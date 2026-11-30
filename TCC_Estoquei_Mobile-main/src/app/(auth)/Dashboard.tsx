import { useState, useCallback } from 'react'
import { StyleSheet, View, Text, TouchableOpacity, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { navigate } from 'expo-router/build/global-state/router'
import { useFocusEffect } from 'expo-router'
import { useAutenticacao } from '@/hooks/useAutenticacao'
import { Drawer } from 'expo-router/drawer'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { carregarDashboard, moeda } from '@/services/Estatisticas'   

export default function Dashboard(){

    const { usuarioContexto } = useAutenticacao()

    const [dados, setDados] = useState({
        totalProdutos: 0,
        totalCategorias: 0,
        vendasHoje: 0,
        itensVendidosHoje: 0,
        produtoDestaque: 'Nenhum',
        alertas: 0,
        zerados: 0,
        baixos: 0,
    })

    useFocusEffect(
        useCallback(() => {
            carregarDashboard()
                .then(setDados)
                .catch((erro) => console.log('Erro ao carregar dashboard:', erro))
        }, [])
    )

    const Cadastro = () => {
        navigate('/CadastroProdutos')
    }

    const Relatorio = () => {
        navigate('/Relatorio')
    }

    return(
        <SafeAreaView style={estilos.conteiner}>

            <Drawer.Screen options={{ title: 'Dashboard' }} />

            <ScrollView contentContainerStyle={estilos.scroll}>

                <Text style={estilos.titulo}>Dashboard/Início</Text>

                <View style={estilos.linha}>
                    <View style={estilos.quadrado}>
                        <Text style={estilos.tituloCard}>Total de Produtos</Text>
                        <Text style={estilos.valorCard}>{dados.totalProdutos}</Text>
                        <Text style={estilos.descricaoCard}>{dados.totalCategorias} categorias</Text>
                    </View>

                    <View style={estilos.quadrado}>
                        <Text style={estilos.tituloCard}>Vendas Hoje</Text>
                        <Text style={estilos.valorCard}>{moeda(dados.vendasHoje)}</Text>
                        <Text style={estilos.descricaoCard}>{dados.itensVendidosHoje} itens vendidos</Text>
                    </View>
                </View>

                <View style={estilos.quadrado}>
                    <Text style={estilos.tituloCard}>Produto em Destaque</Text>
                    <Text style={estilos.valorCard}>{dados.produtoDestaque}</Text>
                    <Text style={estilos.linkCard}>Ver detalhes</Text>
                </View>

                <View style={[estilos.quadrado, estilos.destaque]}>
                    <Text style={[estilos.tituloCard, estilos.textoClaro]}>Alertas de Estoque</Text>
                    <Text style={[estilos.valorCard, estilos.textoClaro]}>{dados.alertas}</Text>
                    <Text style={[estilos.descricaoCard, estilos.textoClaro]}>{dados.zerados} zerados, {dados.baixos} baixos</Text>
                </View>

                <View style={estilos.quadradoGrande}>
                    <Text style={estilos.tituloCard}>Ações Rápidas</Text>

                    <TouchableOpacity onPress={Cadastro} style={estilos.botaoAcao}>
                        <Text style={estilos.botaoAcaoTexto}>Cadastrar produto</Text>
                    </TouchableOpacity>

                    <TouchableOpacity  style={estilos.botaoAcao}>
                        <Text style={estilos.botaoAcaoTexto}>Registrar movimentação</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={Relatorio} style={estilos.botaoAcao}>
                        <Text style={estilos.botaoAcaoTexto}>Ver relatórios</Text>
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
        padding: 18,
        paddingBottom: 40,
    },
    titulo: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio2,
        color: Cores.primariaEscura,
        marginBottom: 16,
    },
    linha: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },
    quadrado: {
        flex: 1,
        backgroundColor: Cores.corsuperficie,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.corborda,
        padding: 14,
        marginBottom: 12,
    },
    quadradoGrande: {
        backgroundColor: Cores.corsuperficie,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.corborda,
        padding: 18,
        marginBottom: 12,
    },
    destaque: {
        backgroundColor: Cores.corprimaria,
        borderColor: Cores.corprimaria,
    },
    tituloCard: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.pequeno,
        color: Cores.cortextosecundario,
        marginBottom: 6,
    },
    valorCard: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio2,
        color: Cores.primariaEscura,
    },
    descricaoCard: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.pequeno,
        color: Cores.corprimaria,
        marginTop: 4,
    },
    linkCard: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.pequeno,
        color: Cores.corprimaria,
        marginTop: 6,
    },
    textoClaro: {
        color: Cores.cortextoclaro,
    },
    botaoAcao: {
        borderWidth: 1,
        borderColor: Cores.corbordadestaque,
        borderRadius: 8,
        paddingVertical: 12,
        paddingHorizontal: 14,
        marginTop: 10,
    },
    botaoAcaoTexto: {
        fontFamily: Fontes.baseBold,
        color: Cores.corprimariahover,
        fontSize: Fontes.pequeno,
    },
})
