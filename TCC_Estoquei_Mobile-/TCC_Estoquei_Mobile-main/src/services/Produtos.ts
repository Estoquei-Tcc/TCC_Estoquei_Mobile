import { collection, onSnapshot, query, where } from 'firebase/firestore'
import { db } from './Firebase'
import { ProdutoTipo } from '@/types/Produto'

type ProdutoDocumento = ProdutoTipo & {
    usuarioId: string
}

export type ProdutoBanco = ProdutoDocumento & {
    id: string
}

const produtos = collection(db, 'produtos')

// Mantém a lista de produtos sincronizada com o banco
export function observarProdutos(
    usuarioId: string,
    aoAtualizar: (produtos: ProdutoBanco[]) => void,
    aoFalhar: (erro: Error) => void,
): () => void {
    const consulta = query(produtos, where('usuarioId', '==', usuarioId))
    return onSnapshot(consulta, (resultado) => {
        aoAtualizar(resultado.docs.map((documento) => ({
            ...(documento.data() as ProdutoDocumento),
            id: documento.id,
        })))
    }, aoFalhar)
}
