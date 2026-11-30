import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert, ActivityIndicator } from 'react-native'
import { useEffect, useState } from 'react'
import { useLocalSearchParams } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { navigate } from 'expo-router/build/global-state/router'
import { Drawer } from 'expo-router/drawer'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { type ProdutoTipo } from '@/types/ProdutoTipo'
import { type MovimentoTipo } from '@/types/MovimentoTipo'
import { observarProduto, observarMovimentos, excluirProduto, calcularStatus } from '@/services/ProdutosServico'

export default function DetalheProduto() {

    // Código do produto recebido da lista
    const { codigo } = useLocalSearchParams<{ codigo: string }>()

    const [produto,    setProduto]    = useState<ProdutoTipo | null>(null)
    const [historico,  setHistorico]  = useState<MovimentoTipo[]>([])
    const [carregando, setCarregando] = useState(true)

    useEffect(() => {
        const numero = Number(codigo)
        const aoErrar = (erro: Error) => { setCarregando(false); Alert.alert('Erro', erro.message) }

        const pararProduto = observarProduto(numero, (p) => { setProduto(p); setCarregando(false) }, aoErrar)
        const pararMovimentos = observarMovimentos(numero, setHistorico, aoErrar)

        return () => { pararProduto(); pararMovimentos() }
    }, [codigo])

    if (carregando) {
        return (
            <SafeAreaView style={[estilos.conteiner, estilos.centro]}>
                <ActivityIndicator size="large" color={Cores.corprimaria} />
            </SafeAreaView>
        )
    }

    if (!produto) {
        return (
            <SafeAreaView style={[estilos.conteiner, estilos.centro]}>
                <Text style={estilos.linhaLabel}>Produto não encontrado.</Text>
                <TouchableOpacity style={estilos.btnPrimario} onPress={() => navigate('/ListaProdutos')}>
                    <Text style={estilos.btnPrimarioTexto}>Voltar para a lista</Text>
                </TouchableOpacity>
            </SafeAreaView>
        )
    }

    const irParaMovimento = () => navigate({ pathname: '/Registrar-Movimento', params: { produto: produto.codigo } } as any)
    const excluir = () => Alert.alert('Excluir', 'Deseja excluir este produto?', [
        { text: 'Cancelar', style: 'cancel' },
        {
            text: 'Excluir',
            onPress: async () => {
                try {
                    await excluirProduto(produto.codigo)
                    navigate('/ListaProdutos')
                } catch (erro) {
                    Alert.alert('Erro ao excluir', erro instanceof Error ? erro.message : String(erro))
                }
            },
        },
    ])

    const status = calcularStatus(produto)
    const margem = produto.precoVenda > 0
        ? Math.round(((produto.precoVenda - produto.precoCusto) / produto.precoVenda) * 100)
        : 0

    return (
        <SafeAreaView style={estilos.conteiner}>
            <Drawer.Screen options={{ title: produto.nome }} />

            <ScrollView contentContainerStyle={estilos.scroll}>

                {/* botões de cima */}
                <View style={estilos.acoes}>
                    <TouchableOpacity style={estilos.btnPerigo} onPress={excluir}>
                        <Text style={estilos.btnPerigoTexto}>Excluir</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={estilos.btnPrimario} onPress={irParaMovimento}>
                        <Text style={estilos.btnPrimarioTexto}>+ Registrar movimentação</Text>
                    </TouchableOpacity>
                </View>

                {/* parte da informação */}
                <View style={estilos.card}>
                    <Text style={estilos.cardTitulo}>INFORMAÇÕES</Text>

                    <View style={estilos.linha}>
                        <Text style={estilos.linhaLabel}>Categoria</Text>
                        <Text style={estilos.linhaValor}>{produto.categoria}</Text>
                    </View>
                    <View style={estilos.linha}>
                        <Text style={estilos.linhaLabel}>Fornecedor</Text>
                        <Text style={estilos.linhaValor}>{produto.fornecedor}</Text>
                    </View>
                    <View style={estilos.linha}>
                        <Text style={estilos.linhaLabel}>Código</Text>
                        <Text style={estilos.linhaValor}>{produto.codigo}</Text>
                    </View>
                    <View style={estilos.linha}>
                        <Text style={estilos.linhaLabel}>Status</Text>
                        <Text style={[estilos.linhaValor, { color: Cores.corprimaria, fontFamily: Fontes.baseBold }]}>{status}</Text>
                    </View>
                </View>

                {/* parte do estoque */}
                <View style={estilos.card}>
                    <Text style={estilos.cardTitulo}>ESTOQUE</Text>
                    <View style={estilos.estoqueRow}>
                        <View style={estilos.quadrado}>
                            <Text style={estilos.tituloCard}>ATUAL</Text>
                            <Text style={[estilos.valorCard, { color: Cores.corprimaria }]}>{produto.estoque}</Text>
                            <Text style={estilos.descricaoCard}>unidades</Text>
                        </View>
                        <View style={estilos.quadrado}>
                            <Text style={estilos.tituloCard}>MÍNIMO</Text>
                            <Text style={[estilos.valorCard, { color: Cores.corprimaria }]}>{produto.qtdMin}</Text>
                            <Text style={estilos.descricaoCard}>unidades</Text>
                        </View>
                    </View>
                </View>

                {/*os preços */}
                <View style={estilos.card}>
                    <Text style={estilos.cardTitulo}>PREÇOS</Text>
                    <View style={estilos.estoqueRow}>
                        <View style={estilos.quadrado}>
                            <Text style={estilos.tituloCard}>CUSTO</Text>
                            <Text style={estilos.valorCard}>R${produto.precoCusto.toFixed(2)}</Text>
                            <Text style={estilos.descricaoCard}>preço de compra</Text>
                        </View>
                        <View style={estilos.quadrado}>
                            <Text style={estilos.tituloCard}>VENDA</Text>
                            <Text style={estilos.valorCard}>R${produto.precoVenda.toFixed(2)}</Text>
                            <Text style={estilos.descricaoCard}>preço ao cliente</Text>
                        </View>
                    </View>
                    <View style={estilos.margemRow}>
                        <Text style={estilos.linhaLabel}>Margem de lucro</Text>
                        <Text style={[estilos.linhaValor, { color: '#176243', fontFamily: Fontes.baseBold }]}>{margem}%</Text>
                    </View>
                </View>

                {/* o histórico */}
                <View style={estilos.card}>
                    <Text style={estilos.cardTitulo}>HISTÓRICO DE MOVIMENTAÇÕES</Text>

                    {historico.length === 0 && (
                        <Text style={estilos.historicoInfo}>Nenhuma movimentação registrada.</Text>
                    )}

                    {historico.map((h) => {
                        const entrada = h.entrasai === 'entrada'
                        return (
                            <View key={h.id} style={estilos.historicoItem}>
                                <View style={[estilos.historicoBadge, { backgroundColor: entrada ? '#e7f6ed' : '#fdeaea' }]}>
                                    <Text style={{ fontSize: Fontes.pequeno, fontFamily: Fontes.baseBold, color: entrada ? '#176243' : '#8b1f1f' }}>
                                        {entrada ? 'Entrada' : 'Saída'}
                                    </Text>
                                </View>
                                <Text style={estilos.historicoQtd}>
                                    {entrada ? '+' : '-'}{h.quantidade} un.
                                </Text>
                                <Text style={estilos.historicoInfo}>{h.responsavel}</Text>
                                <Text style={estilos.historicoInfo}>{new Date(h.data).toLocaleDateString('pt-BR')}</Text>
                            </View>
                        )
                    })}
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
    centro: {
        justifyContent: 'center',
        alignItems: 'center',
        gap: 16,
        padding: 16,
    },
    scroll: {
        padding: 16,
        gap: 12,
    },

    // Ações
    acoes: {
        flexDirection: 'row',
        gap: 10,
        marginBottom: 4,
    },
    btnPerigo: {
        borderWidth: 1.5,
        borderColor: Cores.corborda,
        backgroundColor: Cores.corfundo,
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 10,
        alignItems: 'center',
    },
    btnPerigoTexto: {
        color: '#8b1f1f',
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio1,
    },
    btnPrimario: {
        flex: 1,
        backgroundColor: Cores.corprimaria,
        paddingVertical: 12,
        paddingHorizontal: 18,
        borderRadius: 10,
        alignItems: 'center',
    },
    btnPrimarioTexto: {
        color: Cores.corsuperficie,
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio1,
    },

    // Card
    card: {
        backgroundColor: Cores.corsuperficie,
        borderRadius: 15,
        padding: 16,
        borderWidth: 1,
        borderColor: Cores.corborda,
        gap: 10,
    },
    cardTitulo: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseBold,
        color: Cores.cortextosecundario,
        marginBottom: 4,
    },

    // Linha info
    linha: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
        borderBottomWidth: 1,
        borderColor: Cores.corborda,
    },
    linhaLabel: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.cortextosecundario,
    },
    linhaValor: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.primariaEscura,
    },

    // Estoque / Preços
    estoqueRow: {
        flexDirection: 'row',
        gap: 12,
    },
    quadrado: {
        flex: 1,
        backgroundColor: Cores.corfundo,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.corborda,
        padding: 14,
    },
    tituloCard: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseBold,
        color: Cores.cortextosecundario,
        marginBottom: 4,
    },
    valorCard: {
        fontSize: Fontes.grande1,
        fontFamily: Fontes.baseBold,
        color: Cores.primariaEscura,
    },
    descricaoCard: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseRegular,
        color: Cores.cortextosecundario,
        marginTop: 2,
    },
    margemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: Cores.corfundo,
        borderRadius: 10,
        paddingHorizontal: 14,
        paddingVertical: 10,
    },

    // Histórico
    historicoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderColor: Cores.corborda,
    },
    historicoBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 20,
    },
    historicoQtd: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseBold,
        color: Cores.primariaEscura,
        minWidth: 55,
    },
    historicoInfo: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseRegular,
        color: Cores.cortextosecundario,
        flex: 1,
    },
})