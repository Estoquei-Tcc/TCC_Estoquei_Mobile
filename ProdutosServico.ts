import { getApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import {
    initializeFirestore,
    getFirestore,
    collection,
    doc,
    getDocs,
    onSnapshot,
    query,
    where,
    runTransaction,
    deleteDoc,
    type Firestore,
    type Unsubscribe,
} from 'firebase/firestore'
import { type ProdutoTipo, type StatusProduto } from '@/types/ProdutoTipo'
import { type MovimentoTipo } from '@/types/MovimentoTipo'

// ─── Conexão ──────────────────────────────────────────────────────────────────

// Usa o app do Firebase que já foi iniciado na autenticação.
let banco: Firestore | null = null

const bancoDeDados = (): Firestore => {
    if (banco) return banco
    const app = getApp()
    try {
        // Evita travamentos de conexão comuns no React Native / Expo
        banco = initializeFirestore(app, { experimentalAutoDetectLongPolling: true })
    } catch {
        banco = getFirestore(app)
    }
    return banco
}

const usuarioAtual = () => {
    const usuario = getAuth().currentUser
    if (!usuario) throw new Error('Usuário não autenticado.')
    return usuario
}

// Mesmas coleções do site (cada documento tem o campo usuarioId, que as regras exigem)
const produtosRef   = () => collection(bancoDeDados(), 'produtos')
const historicoRef  = () => collection(bancoDeDados(), 'historico')
const contadorRef   = () => doc(bancoDeDados(), 'contadoresProdutos', usuarioAtual().uid)

// Só os produtos do usuário logado (as regras só permitem esse filtro)
const meusProdutos = () => query(produtosRef(), where('usuarioId', '==', usuarioAtual().uid))

// ─── Regras ───────────────────────────────────────────────────────────────────

export const calcularStatus = (
    produto: Pick<ProdutoTipo, 'estoque' | 'qtdMin'> & { qtdMax?: number },
): StatusProduto => {
    if (produto.estoque <= 0) return 'Esgotado'
    if (produto.estoque <= produto.qtdMin) return 'Baixo'
    return 'Normal'
}

// O site também guarda o status no documento, então o celular grava igual
// (o "Cheio" só vale quando existe um máximo definido)
const statusParaGravar = (p: Pick<ProdutoTipo, 'estoque' | 'qtdMin' | 'qtdMax'>): string => {
    if (p.estoque <= 0) return 'Esgotado'
    if (p.estoque <= p.qtdMin) return 'Baixo'
    if (p.qtdMax > 0 && p.estoque >= p.qtdMax) return 'Cheio'
    return 'Normal'
}

// Converte o documento do banco para o tipo usado nas telas
const paraProduto = (dados: any): ProdutoTipo => ({
    nome:       dados.nome ?? '',
    codigo:     dados.codigo,
    descricao:  dados.descricao ?? '',
    categoria:  dados.categoria ?? '',
    marca:      dados.marca ?? '',
    precoCusto: dados.precoCusto ?? 0,
    precoVenda: dados.precoVenda ?? 0,
    fornecedor: dados.fornecedor ?? '',
    estoque:    dados.estoque ?? 0,
    qtdMin:     dados.qtdMin ?? 0,
    qtdMax:     dados.qtdMax ?? 0,
    ativo:      dados.ativo ?? true,
})

// Procura o documento do produto pelo código (o id do documento é gerado pelo banco)
async function buscarDocumento(codigo: number) {
    const consulta = query(meusProdutos(), where('codigo', '==', codigo))
    const resultado = await getDocs(consulta)
    if (resultado.empty) throw new Error('Produto não encontrado.')
    return resultado.docs[0].ref
}

// ─── Produtos ─────────────────────────────────────────────────────────────────

// O código é gerado automaticamente com o mesmo contador do site e devolvido no final.
export async function criarProduto(produto: Omit<ProdutoTipo, 'codigo'>): Promise<number> {
    const usuario = usuarioAtual()
    const refContador = contadorRef()

    // Se o contador ainda não existe, começa do maior código que já está cadastrado
    let maiorExistente = 0
    const contadorAtual = await getDocs(query(meusProdutos()))
    contadorAtual.forEach((d) => { maiorExistente = Math.max(maiorExistente, d.data().codigo ?? 0) })

    const novoRef = doc(produtosRef())

    return runTransaction(bancoDeDados(), async (transacao) => {
        const contador = await transacao.get(refContador)
        const ultimo = contador.exists() ? (contador.data().ultimoCodigo as number) : maiorExistente
        const codigo = ultimo + 1

        transacao.set(refContador, { ultimoCodigo: codigo })
        transacao.set(novoRef, {
            ...produto,
            codigo,
            status: statusParaGravar(produto),
            usuarioId: usuario.uid,
        })
        return codigo
    })
}

// Avisa a tela toda vez que a lista muda no banco
export function observarProdutos(
    aoMudar: (produtos: ProdutoTipo[]) => void,
    aoErrar: (erro: Error) => void,
): Unsubscribe {
    try {
        return onSnapshot(
            meusProdutos(),
            (resultado) => {
                const lista = resultado.docs.map((d) => paraProduto(d.data()))
                lista.sort((a, b) => a.nome.localeCompare(b.nome))
                aoMudar(lista)
            },
            aoErrar,
        )
    } catch (erro) {
        aoErrar(erro as Error)
        return () => {}
    }
}

export function observarProduto(
    codigo: number,
    aoMudar: (produto: ProdutoTipo | null) => void,
    aoErrar: (erro: Error) => void,
): Unsubscribe {
    try {
        return onSnapshot(
            query(meusProdutos(), where('codigo', '==', codigo)),
            (resultado) => aoMudar(resultado.empty ? null : paraProduto(resultado.docs[0].data())),
            aoErrar,
        )
    } catch (erro) {
        aoErrar(erro as Error)
        return () => {}
    }
}

// As regras do banco não permitem apagar o histórico, então só o produto é excluído
// (igual ao site)
export async function excluirProduto(codigo: number): Promise<void> {
    const ref = await buscarDocumento(codigo)
    await deleteDoc(ref)
}

// ─── Movimentos ───────────────────────────────────────────────────────────────

export function observarMovimentos(
    codigo: number,
    aoMudar: (movimentos: MovimentoTipo[]) => void,
    aoErrar: (erro: Error) => void,
): Unsubscribe {
    try {
        // Só filtros de igualdade (não precisa criar índice); a ordenação é feita aqui
        const consulta = query(
            historicoRef(),
            where('usuarioId', '==', usuarioAtual().uid),
            where('produto', '==', codigo),
        )
        return onSnapshot(
            consulta,
            (resultado) => {
                const lista = resultado.docs.map((d) => ({ id: d.id, ...d.data() }) as MovimentoTipo)
                lista.sort((a, b) => String(b.data).localeCompare(String(a.data)))
                aoMudar(lista)
            },
            aoErrar,
        )
    } catch (erro) {
        aoErrar(erro as Error)
        return () => {}
    }
}

// Registra a entrada/saída e atualiza o estoque no mesmo passo (transação)
export async function registrarMovimento(
    codigo: number,
    tipo: 'entrada' | 'saida',
    quantidade: number,
): Promise<void> {
    const usuario = usuarioAtual()
    const refProduto = await buscarDocumento(codigo)
    const refMovimento = doc(historicoRef())

    await runTransaction(bancoDeDados(), async (transacao) => {
        const produto = await transacao.get(refProduto)
        if (!produto.exists()) throw new Error('Produto não encontrado.')

        const dados = produto.data() as ProdutoTipo
        const novo = tipo === 'entrada' ? dados.estoque + quantidade : dados.estoque - quantidade
        if (novo < 0) throw new Error('Estoque insuficiente para essa saída.')

        transacao.update(refProduto, {
            estoque: novo,
            status: statusParaGravar({ estoque: novo, qtdMin: dados.qtdMin, qtdMax: dados.qtdMax }),
        })
        transacao.set(refMovimento, {
            produto: codigo,
            quantidade,
            data: new Date().toISOString(),
            entrasai: tipo,
            responsavel: usuario.email ?? '',
            usuarioId: usuario.uid,
        })
    })
}
