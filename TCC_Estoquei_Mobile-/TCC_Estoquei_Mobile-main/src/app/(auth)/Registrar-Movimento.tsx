import { useEffect, useRef, useState } from 'react'
import { StyleSheet, View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Drawer } from 'expo-router/drawer'
import { useLocalSearchParams } from 'expo-router'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { Seletor } from '@/components/Seletor'
import { Segmentado } from '@/components/Segmentado'
import { useProdutos } from '@/hooks/useProdutos'
import { useHistorico } from '@/hooks/useHistorico'

type EntradaSaida = 'entrada' | 'saida'
type UnidadeTotal = 'uni' | 'tot'

type Erros = {
    produto?: string
    quantidade?: string
    entrasai?: string
    preco?: string
    unitot?: string
}

export default function RegistrarMovimento() {

    const { produtos, carregando, erro } = useProdutos()
    const { guardarMovimento } = useHistorico(false)

    // Quando vem da tela de detalhes, o produto chega pelo parâmetro "produto" (id do documento)
    const { produto: produtoSelecionado } = useLocalSearchParams<{ produto?: string }>()
    const parametroAplicado = useRef<string | undefined>(undefined)

    const [codigoProduto, setCodigoProduto] = useState<number | undefined>(undefined)
    const [quantidade, setQuantidade] = useState('')
    const [entrasai, setEntrasai] = useState<EntradaSaida | undefined>(undefined)
    const [preco, setPreco] = useState('')
    const [unitot, setUnitot] = useState<UnidadeTotal | undefined>(undefined)

    const [erros, setErros] = useState<Erros>({})
    const [salvando, setSalvando] = useState(false)

    useEffect(() => {
        if (!produtoSelecionado || parametroAplicado.current === produtoSelecionado) return
        const escolhido = produtos.find((produto) => produto.id === produtoSelecionado)
        if (escolhido) {
            setCodigoProduto(escolhido.codigo)
            parametroAplicado.current = produtoSelecionado
        }
    }, [produtos, produtoSelecionado])

    // Aceita vírgula ou ponto; campo vazio = preço não informado
    const lerPreco = (): number | undefined => {
        const texto = preco.trim().replace(',', '.')
        return texto === '' ? undefined : Number(texto)
    }

    const validar = (): Erros => {
        const novosErros: Erros = {}
        const valorQuantidade = Number(quantidade)
        const valorPreco = lerPreco()

        if (codigoProduto === undefined) novosErros.produto = 'Informe o produto.'
        if (!Number.isFinite(valorQuantidade) || valorQuantidade < 1) novosErros.quantidade = 'Informe uma quantidade válida.'
        if (!entrasai) novosErros.entrasai = 'Informe entrada ou saída.'
        if (valorPreco !== undefined) {
            if (!Number.isFinite(valorPreco) || valorPreco <= 0) novosErros.preco = 'Informe um preço válido.'
            if (!unitot) novosErros.unitot = 'Informe se o preço é por unidade ou total.'
        }
        return novosErros
    }

    const limpar = () => {
        setCodigoProduto(undefined)
        setQuantidade('')
        setEntrasai(undefined)
        setPreco('')
        setUnitot(undefined)
        setErros({})
        parametroAplicado.current = undefined
    }

    const registrarMovimento = async () => {
        const novosErros = validar()
        setErros(novosErros)
        if (Object.keys(novosErros).length > 0) return
        if (codigoProduto === undefined || !entrasai) return

        // Procurar produto escolhido
        const produto = produtos.find((p) => p.codigo === codigoProduto)
        if (!produto) {
            Alert.alert('Atenção', 'Produto não encontrado!')
            return
        }

        const valorPreco = lerPreco()

        setSalvando(true)
        try {
            await guardarMovimento({
                produtoId: produto.id,
                quantidade: Number(quantidade),
                entrasai,
                preco: valorPreco,
                unitot: valorPreco === undefined ? undefined : unitot,
            })
            Alert.alert('Sucesso', 'Movimento registrado com sucesso!')
            limpar()
        } catch (error) {
            Alert.alert('Atenção', error instanceof Error ? error.message : 'Não foi possível registrar o movimento. Tente novamente.')
        } finally {
            setSalvando(false)
        }
    }

    return (
        <SafeAreaView style={estilos.conteiner}>
            <Drawer.Screen options={{ title: 'Registrar Movimento' }} />

            <ScrollView contentContainerStyle={estilos.scroll} keyboardShouldPersistTaps="handled">
                <View style={estilos.card}>

                    <Text style={estilos.titulo}>Registrar movimento</Text>

                    {erro && <Text style={estilos.mensagem}>{erro}</Text>}

                    <Text style={estilos.label}>Produto</Text>
                    <Seletor
                        titulo="Selecione um produto"
                        placeholder={carregando ? 'Carregando produtos...' : 'Selecione um produto'}
                        textoVazio="Nenhum produto cadastrado."
                        opcoes={produtos.map((produto) => ({ valor: produto.codigo, rotulo: produto.nome }))}
                        valor={codigoProduto}
                        aoSelecionar={setCodigoProduto}
                    />
                    {erros.produto && <Text style={estilos.mensagem}>{erros.produto}</Text>}

                    <Text style={estilos.label}>Quantidade</Text>
                    <TextInput
                        style={estilos.input}
                        placeholder="Quantidade"
                        placeholderTextColor={Cores.cortextosecundario}
                        value={quantidade}
                        onChangeText={(texto) => setQuantidade(texto.replace(/[^0-9]/g, ''))}
                        keyboardType="numeric"
                    />
                    {erros.quantidade && <Text style={estilos.mensagem}>{erros.quantidade}</Text>}

                    <Text style={estilos.label}>Entrada ou saída</Text>
                    <Segmentado<EntradaSaida>
                        opcoes={[
                            { valor: 'entrada', rotulo: 'Entrada' },
                            { valor: 'saida', rotulo: 'Saída' },
                        ]}
                        valor={entrasai}
                        aoSelecionar={setEntrasai}
                    />
                    {erros.entrasai && <Text style={estilos.mensagem}>{erros.entrasai}</Text>}

                    <View style={estilos.separador} />

                    <Text style={estilos.label}>Preço</Text>
                    <Text style={estilos.alerta}>
                        *Esse campo é opcional e só deve ser preenchido caso o preço do produto seja diferente do cadastrado*
                    </Text>
                    <TextInput
                        style={estilos.input}
                        placeholder="0,00"
                        placeholderTextColor={Cores.cortextosecundario}
                        value={preco}
                        onChangeText={setPreco}
                        keyboardType="decimal-pad"
                    />
                    {erros.preco && <Text style={estilos.mensagem}>{erros.preco}</Text>}

                    <Segmentado<UnidadeTotal>
                        opcoes={[
                            { valor: 'uni', rotulo: 'Unidade' },
                            { valor: 'tot', rotulo: 'Total' },
                        ]}
                        valor={unitot}
                        aoSelecionar={setUnitot}
                    />
                    {erros.unitot && <Text style={estilos.mensagem}>{erros.unitot}</Text>}

                    <TouchableOpacity
                        style={[estilos.botao, salvando && { opacity: 0.6 }]}
                        onPress={registrarMovimento}
                        disabled={salvando}
                    >
                        <Text style={estilos.botaoTexto}>{salvando ? 'Salvando...' : 'Criar'}</Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

const estilos = StyleSheet.create({
    conteiner: {
        flex: 1,
        backgroundColor: Cores.corfundo,
    },
    scroll: {
        padding: 15,
    },
    card: {
        backgroundColor: Cores.corsuperficie,
        borderRadius: 15,
        padding: 15,
        gap: 10,
        borderWidth: 1,
        borderColor: Cores.corborda,
    },
    titulo: {
        fontSize: Fontes.medio2,
        fontFamily: Fontes.baseBold,
        color: Cores.primariaEscura,
        marginBottom: 4,
    },
    label: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseBold,
        color: Cores.corprimaria,
        marginBottom: 2,
    },
    input: {
        backgroundColor: Cores.corfundo,
        borderWidth: 1,
        borderColor: Cores.corborda,
        borderRadius: 10,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.primariaEscura,
    },
    separador: {
        height: 1,
        backgroundColor: Cores.corborda,
        marginVertical: 6,
    },
    alerta: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseRegular,
        color: Cores.cortextosecundario,
    },
    mensagem: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseRegular,
        color: Cores.corerro,
    },
    botao: {
        backgroundColor: Cores.corprimaria,
        paddingVertical: 14,
        paddingHorizontal: 25,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    botaoTexto: {
        color: Cores.corsuperficie,
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio1,
    },
})
