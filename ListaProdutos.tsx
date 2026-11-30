import { StyleSheet, View, Text, TouchableOpacity, FlatList, ActivityIndicator, Alert } from 'react-native'
import { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { navigate } from 'expo-router/build/global-state/router'
import { Drawer } from 'expo-router/drawer'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { type ProdutoTipo } from '@/types/ProdutoTipo'
import { observarProdutos, calcularStatus } from '@/services/ProdutosServico'

export default function ListaProdutos() {

    const [produtos,   setProdutos]   = useState<ProdutoTipo[]>([])
    const [carregando, setCarregando] = useState(true)

    // Fica "escutando" o banco: produto novo ou excluído atualiza a lista na hora
    useEffect(() => {
        const parar = observarProdutos(
            (lista) => { setProdutos(lista); setCarregando(false) },
            (erro)  => { setCarregando(false); Alert.alert('Erro ao carregar produtos', erro.message) },
        )
        return parar
    }, [])

    const irParaCadastro = () => navigate('/CadastroProdutos')
    const irParaDetalhe  = (codigo: number) => navigate({ pathname: '/DetalheProduto', params: { codigo } } as any)

    return (
        <SafeAreaView style={estilos.conteiner}>
            <Drawer.Screen options={{ title: 'Lista de Produtos' }} />

            <View style={estilos.topo}>
                <TouchableOpacity onPress={irParaCadastro} style={estilos.botao}>
                    <Text style={estilos.botaoTexto}>+ Adicionar produto</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={produtos}
                keyExtractor={(item) => String(item.codigo)}
                contentContainerStyle={estilos.lista}
                ListEmptyComponent={
                    carregando
                        ? <ActivityIndicator size="large" color={Cores.corprimaria} style={estilos.vazio} />
                        : (
                            <View style={estilos.vazio}>
                                <Text style={estilos.vazioTexto}>Nenhum produto cadastrado.</Text>
                                <TouchableOpacity onPress={irParaCadastro} style={estilos.botao}>
                                    <Text style={estilos.botaoTexto}>Cadastrar primeiro produto</Text>
                                </TouchableOpacity>
                            </View>
                        )
                }
                renderItem={({ item }) => {
                    const status = calcularStatus(item)
                    const statusCor =
                        status === 'Esgotado' ? '#8b1f1f'
                        : status === 'Baixo'  ? '#FF8C00'
                        : '#176243'

                    return (
                        <TouchableOpacity style={estilos.card} onPress={() => irParaDetalhe(item.codigo)}>
                            <View style={estilos.cardTopo}>
                                <Text style={estilos.cardNome}>{item.nome}</Text>
                                <View style={[estilos.badge, { backgroundColor: statusCor }]}>
                                    <Text style={estilos.badgeTexto}>{status}</Text>
                                </View>
                            </View>
                            <Text style={estilos.cardInfo}>Cód: {item.codigo}  ·  {item.categoria}</Text>
                            <Text style={estilos.cardEstoque}>Estoque: {item.estoque} un.</Text>
                        </TouchableOpacity>
                    )
                }}
            />
        </SafeAreaView>
    )
}

const estilos = StyleSheet.create({
    conteiner: {
        flex: 1,
        backgroundColor: Cores.corfundo,
    },
    topo: {
        padding: 16,
    },
    lista: {
        paddingHorizontal: 16,
        paddingBottom: 32,
        gap: 10,
    },
    card: {
        backgroundColor: Cores.corsuperficie,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.corborda,
        padding: 16,
    },
    cardTopo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 6,
    },
    cardNome: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseBold,
        color: Cores.primariaEscura,
        flex: 1,
        marginRight: 10,
    },
    cardInfo: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseRegular,
        color: Cores.cortextosecundario,
        marginBottom: 4,
    },
    cardEstoque: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseBold,
        color: Cores.primariaEscura,
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: 20,
    },
    badgeTexto: {
        fontSize: Fontes.pequeno,
        fontFamily: Fontes.baseBold,
        color: Cores.corsuperficie,
    },
    botao: {
        backgroundColor: Cores.corprimaria,
        paddingVertical: 14,
        paddingHorizontal: 25,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    botaoTexto: {
        color: Cores.corsuperficie,
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio1,
    },
    vazio: {
        alignItems: 'center',
        marginTop: 60,
        gap: 20,
    },
    vazioTexto: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.corprimariahover,
    },
})
