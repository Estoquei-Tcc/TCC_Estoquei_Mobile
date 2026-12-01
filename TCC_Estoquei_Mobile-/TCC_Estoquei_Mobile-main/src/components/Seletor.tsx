import { useState } from 'react'
import { StyleSheet, View, Text, TouchableOpacity, Modal, Pressable, FlatList } from 'react-native'
import { MaterialIcons } from '@react-native-vector-icons/material-icons'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'

export type Opcao<T> = {
    valor: T
    rotulo: string
}

interface SeletorProps<T> {
    titulo: string
    placeholder: string
    textoVazio: string
    opcoes: Opcao<T>[]
    valor: T | undefined
    aoSelecionar: (valor: T) => void
}

// Substitui o <select> da versão web por uma lista em janela (modal)
export function Seletor<T extends string | number>({ titulo, placeholder, textoVazio, opcoes, valor, aoSelecionar }: SeletorProps<T>) {

    const [aberto, setAberto] = useState(false)

    const selecionada = opcoes.find((opcao) => opcao.valor === valor)

    const escolher = (novoValor: T) => {
        aoSelecionar(novoValor)
        setAberto(false)
    }

    return (
        <>
            <TouchableOpacity style={estilos.campo} onPress={() => setAberto(true)}>
                <Text
                    style={[estilos.campoTexto, !selecionada && { color: Cores.cortextosecundario }]}
                    numberOfLines={1}
                >
                    {selecionada ? selecionada.rotulo : placeholder}
                </Text>
                <MaterialIcons name="arrow-drop-down" size={Fontes.grande1} color={Cores.corprimaria} />
            </TouchableOpacity>

            <Modal visible={aberto} transparent animationType="fade" onRequestClose={() => setAberto(false)}>
                <Pressable style={estilos.fundo} onPress={() => setAberto(false)}>
                    <Pressable style={estilos.janela} onPress={() => {}}>
                        <Text style={estilos.titulo}>{titulo}</Text>

                        <FlatList
                            data={opcoes}
                            keyExtractor={(opcao) => String(opcao.valor)}
                            ListEmptyComponent={<Text style={estilos.vazio}>{textoVazio}</Text>}
                            renderItem={({ item }) => {
                                const marcada = item.valor === valor
                                return (
                                    <TouchableOpacity style={estilos.item} onPress={() => escolher(item.valor)}>
                                        <Text style={[estilos.itemTexto, marcada && { fontFamily: Fontes.baseBold, color: Cores.corprimaria }]}>
                                            {item.rotulo}
                                        </Text>
                                        {marcada && <MaterialIcons name="check" size={Fontes.medio2} color={Cores.corprimaria} />}
                                    </TouchableOpacity>
                                )
                            }}
                        />
                    </Pressable>
                </Pressable>
            </Modal>
        </>
    )
}

const estilos = StyleSheet.create({
    campo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: Cores.corfundo,
        borderWidth: 1,
        borderColor: Cores.corborda,
        borderRadius: 10,
        paddingLeft: 12,
        paddingRight: 6,
        height: 46,
    },
    campoTexto: {
        flex: 1,
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.primariaEscura,
    },
    fundo: {
        flex: 1,
        backgroundColor: '#00000066',
        justifyContent: 'center',
        padding: 24,
    },
    janela: {
        backgroundColor: Cores.corsuperficie,
        borderRadius: 15,
        padding: 15,
        maxHeight: '70%',
    },
    titulo: {
        fontSize: Fontes.medio2,
        fontFamily: Fontes.baseBold,
        color: Cores.primariaEscura,
        marginBottom: 10,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 5,
        borderBottomWidth: 1,
        borderBottomColor: Cores.corborda,
    },
    itemTexto: {
        flex: 1,
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.primariaEscura,
    },
    vazio: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.cortextosecundario,
        textAlign: 'center',
        paddingVertical: 20,
    },
})
