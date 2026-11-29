export type StatusTipo = 'Esgotado' | 'Baixo' | 'Normal' | 'Cheio'

export type ProdutoTipo = {
    nome: string
    codigo: number
    descricao: string
    categoria: string
    marca: string
    precoCusto: number
    precoVenda: number
    fornecedor: string
    estoque: number
    qtdMin: number
    qtdMax: number
    status: StatusTipo
}
