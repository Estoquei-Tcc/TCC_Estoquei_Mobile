import { useState } from 'react'
import { StyleSheet, Text, View, ScrollView, Pressable, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Drawer } from 'expo-router/drawer'
import { router } from 'expo-router'
import { DatePickerModal, registerTranslation } from 'react-native-paper-dates'
import { MaterialIcons } from '@react-native-vector-icons/material-icons'
import { Cores } from '@/constants/Cores'
import { Fontes } from '@/constants/Fontes'
import { useHistorico } from '@/hooks/useHistorico'
import { useProdutos } from '@/hooks/useProdutos'
import { moeda } from '@/services/Estatisticas'

registerTranslation('pt-BR', {
  save: 'Confirmar',
  selectSingle: 'Selecione a Data',
  selectMultiple: 'Selecione as Datas',
  selectRange: 'Selecione o Período',
  notAccordingToDateFormat: (inputFormat) => `A data deve seguir o formato ${inputFormat}`,
  mustBeHigherThan: (dateString) => `A data deve ser após ${dateString}`,
  mustBeLowerThan: (dateString) => `A data deve ser antes de ${dateString}`,
  mustBeBetween: (dateString1, dateString2) => `A data deve estar entre ${dateString1} e ${dateString2}`,
  dateIsDisabled: 'Esta data não é permitida',
  previous: 'Anterior',
  next: 'Próximo',
  typeInDate: 'Digitar data',
  pickDateFromCalendar: 'Escolher data do calendário',
  close: 'Fechar',
  hour: 'Hora',
  minute: 'Minuto',
})

const dois = (numero: number) => String(numero).padStart(2, '0')

// Usa a data local para não deslocar movimentos próximos da meia-noite
function chaveData(data: Date): string {
  return [data.getFullYear(), dois(data.getMonth() + 1), dois(data.getDate())].join('-')
}

function formatarData(data: Date): string {
  return `${dois(data.getDate())}/${dois(data.getMonth() + 1)}/${data.getFullYear()}`
}

function formatarHorario(data: Date): string {
  return `${dois(data.getHours())}:${dois(data.getMinutes())}`
}

const COLUNAS = [
  { titulo: 'Horário', largura: 80 },
  { titulo: 'Produto', largura: 150 },
  { titulo: 'Marca', largura: 110 },
  { titulo: 'Código', largura: 80 },
  { titulo: 'Quantidade', largura: 110 },
  { titulo: 'Movimento', largura: 100 },
  { titulo: 'Valor total', largura: 120 },
]

export default function Historico() {

  const { movimentacoes, carregando, erro } = useHistorico()
  const { produtos, carregando: carregandoProdutos, erro: erroProdutos } = useProdutos()

  const [dataSelecionada, setDataSelecionada] = useState(new Date())
  const [exibirCalendario, setExibirCalendario] = useState(false)

  const confirmarData = (data: Date | undefined) => {
    if (data) setDataSelecionada(data)
    setExibirCalendario(false)
  }

  const chaveSelecionada = chaveData(dataSelecionada)
  const movimentosDoDia = movimentacoes
    .filter((movimento) => chaveData(movimento.data) === chaveSelecionada)
    .sort((a, b) => b.data.getTime() - a.data.getTime())

  const aguardando = carregando || carregandoProdutos
  const mensagemErro = erro || erroProdutos
  const dataFormatada = formatarData(dataSelecionada)

  const resumo = movimentosDoDia.length === 0
    ? 'Nenhuma movimentação encontrada para este dia.'
    : movimentosDoDia.length === 1
      ? '1 movimentação encontrada.'
      : `${movimentosDoDia.length} movimentações encontradas.`

  return (
    <SafeAreaView style={estilos.conteiner}>
      <Drawer.Screen options={{ title: 'Histórico' }} />

      <ScrollView contentContainerStyle={estilos.scroll}>

        <Text style={estilos.titulo}>Histórico</Text>

        <TouchableOpacity
          style={estilos.botao}
          onPress={() => router.navigate('/(auth)/Registrar-Movimento')}
        >
          <Text style={estilos.botaoTexto}>Registrar movimento</Text>
        </TouchableOpacity>

        <View style={estilos.filtros}>
          <Text style={estilos.label}>Data das movimentações</Text>

          <Pressable style={estilos.campoCalendario} onPress={() => setExibirCalendario(true)}>
            <MaterialIcons name="calendar-month" size={Fontes.grande1} color={Cores.corprimaria} />
            <Text style={estilos.campoCalendarioRotulo}>{dataFormatada}</Text>
          </Pressable>

          <TouchableOpacity style={estilos.botaoLeve} onPress={() => setDataSelecionada(new Date())}>
            <Text style={estilos.botaoLeveTexto}>Hoje</Text>
          </TouchableOpacity>
        </View>

        <DatePickerModal
          locale="pt-BR"
          mode="single"
          visible={exibirCalendario}
          onDismiss={() => setExibirCalendario(false)}
          date={dataSelecionada}
          onConfirm={({ date }: any) => confirmarData(date)}
        />

        {aguardando ? (
          <Text style={estilos.resumo}>Carregando movimentações...</Text>
        ) : mensagemErro ? (
          <Text style={estilos.mensagemErro}>Não foi possível carregar o histórico: {mensagemErro}</Text>
        ) : (
          <>
            <Text style={estilos.mes}>Movimentações de {dataFormatada}</Text>
            <Text style={estilos.resumo}>{resumo}</Text>

            {movimentosDoDia.length > 0 && (
              <View style={estilos.tabelaContainer}>
                <ScrollView horizontal>
                  <View>
                    <View style={[estilos.linha, estilos.cabecalho]}>
                      {COLUNAS.map((coluna) => (
                        <Text
                          key={coluna.titulo}
                          style={[estilos.celula, estilos.textoCabecalho, { width: coluna.largura }]}
                        >
                          {coluna.titulo}
                        </Text>
                      ))}
                    </View>

                    {movimentosDoDia.map((movimento) => {
                      const produto = produtos.find((item) =>
                        movimento.produtoId ? item.id === movimento.produtoId : item.codigo === movimento.codigoProduto
                      )
                      const valores = [
                        formatarHorario(movimento.data),
                        movimento.nomeProduto ?? produto?.nome ?? 'Produto indisponível',
                        movimento.marcaProduto ?? produto?.marca ?? '—',
                        String(movimento.codigoProduto),
                        String(movimento.quantidade),
                        movimento.entrasai === 'entrada' ? 'Entrada' : 'Saída',
                        moeda(movimento.precoTotal),
                      ]

                      return (
                        <View key={movimento.id} style={estilos.linha}>
                          {valores.map((valor, indice) => (
                            <Text key={COLUNAS[indice].titulo} style={[estilos.celula, { width: COLUNAS[indice].largura }]}>
                              {valor}
                            </Text>
                          ))}
                        </View>
                      )
                    })}
                  </View>
                </ScrollView>
              </View>
            )}
          </>
        )}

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
    gap: 12,
  },
  titulo: {
    fontSize: Fontes.medio2,
    fontFamily: Fontes.baseBold,
    color: Cores.primariaEscura,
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
  filtros: {
    backgroundColor: Cores.corsuperficieuave,
    borderWidth: 1,
    borderColor: Cores.corborda,
    borderRadius: 10,
    padding: 15,
    gap: 10,
  },
  label: {
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseBold,
    color: Cores.corprimaria,
  },
  campoCalendario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Cores.corsuperficie,
    borderWidth: 1,
    borderColor: Cores.corbordadestaque,
    borderRadius: 10,
    height: 50,
    paddingHorizontal: 15,
  },
  campoCalendarioRotulo: {
    color: Cores.corprimaria,
    fontFamily: Fontes.baseRegular,
    fontSize: Fontes.medio1,
  },
  botaoLeve: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderWidth: 1,
    borderColor: Cores.corborda,
    borderRadius: 10,
    backgroundColor: Cores.corsuperficie,
  },
  botaoLeveTexto: {
    color: Cores.corprimariahover,
    fontFamily: Fontes.baseBold,
    fontSize: Fontes.medio1,
  },
  mes: {
    fontSize: Fontes.medio1,
    fontFamily: Fontes.baseBold,
    color: Cores.corASB,
  },
  resumo: {
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    color: Cores.cortextosecundario,
  },
  mensagemErro: {
    fontSize: Fontes.pequeno,
    fontFamily: Fontes.baseRegular,
    color: Cores.corerro,
  },
  tabelaContainer: {
    backgroundColor: Cores.corsuperficie,
    borderWidth: 1,
    borderColor: Cores.corborda,
    borderRadius: 10,
    overflow: 'hidden',
  },
  linha: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: Cores.corbordadestaque,
    alignItems: 'center',
  },
  cabecalho: {
    backgroundColor: Cores.corprimaria,
    height: 45,
  },
  textoCabecalho: {
    color: Cores.cortextoclaro,
    fontFamily: Fontes.baseBold,
  },
  celula: {
    padding: 10,
    textAlign: 'center',
    fontFamily: Fontes.baseRegular,
    fontSize: Fontes.pequeno,
    color: Cores.cortextosecundario,
  },
})
