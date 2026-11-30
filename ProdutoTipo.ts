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
    ativo: boolean
}

// O status não é guardado no banco: é calculado a partir do estoque e do mínimo
export type StatusProduto = 'Normal' | 'Baixo' | 'Esgotado'
