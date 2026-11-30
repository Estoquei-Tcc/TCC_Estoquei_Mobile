export type MovimentoTipo = {
    id?: string
    produto: number
    quantidade: number
    data: string
    entrasai: 'entrada' | 'saida'
    responsavel: string
}
