import { useState, useCallback } from 'react'
import { StyleSheet, View, Text, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useFocusEffect } from 'expo-router'
import { Drawer } from 'expo-router/drawer'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { carregarRelatorio, moeda } from '@/services/Estatisticas'

export default function Relatorios(){

    const [dados, setDados] = useState({
        gastos: 0,
        gastosFornecedores: 0,
        receita: 0,
        lucro: 0,
        produtosVendidos: 0,
        ticketMedio: 0,
        categoriaLider: '-',
        melhorDia: '-',
        produtosZerados: 0,
        estoqueBaixo: 0,
    })

    useFocusEffect(
        useCallback(() => {
            carregarRelatorio()
                .then(setDados)
                .catch((erro) => console.log('Erro ao carregar relatório:', erro))
        }, [])
    )

    return(
        <SafeAreaView style={estilos.conteiner}>

            <Drawer.Screen options={{ title: 'Relatórios' }} />

            <ScrollView contentContainerStyle={estilos.scroll}>

                <Text style={estilos.titulo}>Relatório</Text>

                <View style={estilos.quadrado}>
                    <Text style={estilos.tituloCard}>Gastos</Text>
                    <Text style={estilos.valorCard}>{moeda(dados.gastos)}</Text>

                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Fornecedores</Text>
                        <Text style={estilos.valor}>{moeda(dados.gastosFornecedores)}</Text>
                    </View>
                </View>

                <View style={estilos.quadrado}>
                    <Text style={estilos.tituloCard}>Lucro</Text>
                    <Text style={estilos.valorCard}>{moeda(dados.lucro)}</Text>

                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Receita total</Text>
                        <Text style={estilos.valor}>{moeda(dados.receita)}</Text>
                    </View>
                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Gastos totais</Text>
                        <Text style={estilos.valor}>{moeda(dados.gastos)}</Text>
                    </View>
                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Lucro líquido</Text>
                        <Text style={estilos.valor}>{moeda(dados.lucro)}</Text>
                    </View>
                </View>

                <View style={estilos.quadrado}>
                    <Text style={estilos.tituloCard}>Detalhes</Text>

                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Produtos vendidos</Text>
                        <Text style={estilos.valor}>{dados.produtosVendidos} un.</Text>
                    </View>
                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Ticket médio</Text>
                        <Text style={estilos.valor}>{moeda(dados.ticketMedio)}</Text>
                    </View>
                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Categoria líder</Text>
                        <Text style={estilos.valor}>{dados.categoriaLider}</Text>
                    </View>
                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Melhor dia</Text>
                        <Text style={estilos.valor}>{dados.melhorDia}</Text>
                    </View>
                </View>

                <View style={estilos.quadrado}>
                    <Text style={estilos.tituloCard}>Pendências</Text>

                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Produtos zerados</Text>
                        <Text style={estilos.valor}>{dados.produtosZerados}</Text>
                    </View>
                    <View style={estilos.linhaInfo}>
                        <Text style={estilos.chave}>Estoque baixo</Text>
                        <Text style={estilos.valor}>{dados.estoqueBaixo}</Text>
                    </View>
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
        padding: 10,
        paddingBottom: 10,
    },
    titulo: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio2,
        color: Cores.primariaEscura,
        marginBottom: 16,
    },
    quadrado: {
        backgroundColor: Cores.corsuperficie,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: Cores.corborda,
        padding: 14,
        marginBottom: 12,
    },
    tituloCard: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.pequeno,
        color: Cores.corprimaria,
        marginBottom: 6,
    },
    valorCard: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.medio2,
        color: Cores.corprimariahover,
        marginBottom: 10,
    },
    linhaInfo: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 6,
        borderTopWidth: 1,
        borderTopColor: Cores.corsuperficieuave,
    },
    chave: {
        fontFamily: Fontes.baseRegular,
        fontSize: Fontes.pequeno,
        color: Cores.primariaEscura,
    },
    valor: {
        fontFamily: Fontes.baseBold,
        fontSize: Fontes.pequeno,
        color: Cores.corprimaria,
    },
})
