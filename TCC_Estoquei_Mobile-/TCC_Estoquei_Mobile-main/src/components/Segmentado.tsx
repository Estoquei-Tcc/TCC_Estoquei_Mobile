import { StyleSheet, View, Text, TouchableOpacity } from 'react-native'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { Opcao } from '@/components/Seletor'

interface SegmentadoProps<T> {
    opcoes: Opcao<T>[]
    valor: T | undefined
    aoSelecionar: (valor: T) => void
}

// Para escolhas curtas (entrada/saída, unidade/total), no lugar do <select> da versão web
export function Segmentado<T extends string>({ opcoes, valor, aoSelecionar }: SegmentadoProps<T>) {
    return (
        <View style={estilos.linha}>
            {opcoes.map((opcao) => {
                const marcada = opcao.valor === valor
                return (
                    <TouchableOpacity
                        key={opcao.valor}
                        style={[estilos.opcao, marcada && estilos.opcaoMarcada]}
                        onPress={() => aoSelecionar(opcao.valor)}
                    >
                        <Text style={[estilos.opcaoTexto, marcada && estilos.opcaoTextoMarcado]}>
                            {opcao.rotulo}
                        </Text>
                    </TouchableOpacity>
                )
            })}
        </View>
    )
}

const estilos = StyleSheet.create({
    linha: {
        flexDirection: 'row',
        gap: 10,
    },
    opcao: {
        flex: 1,
        height: 46,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: Cores.corfundo,
        borderWidth: 1,
        borderColor: Cores.corborda,
        borderRadius: 10,
    },
    opcaoMarcada: {
        backgroundColor: Cores.corprimaria,
        borderColor: Cores.corprimaria,
    },
    opcaoTexto: {
        fontSize: Fontes.medio1,
        fontFamily: Fontes.baseRegular,
        color: Cores.primariaEscura,
    },
    opcaoTextoMarcado: {
        fontFamily: Fontes.baseBold,
        color: Cores.corsuperficie,
    },
})
