import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { autenticacao } from '@/services/Firebase'
import { observarProdutos, ProdutoBanco } from '@/services/Produtos'

export function useProdutos() {

    const [produtos, setProdutos] = useState<ProdutoBanco[]>([])
    const [carregando, setCarregando] = useState(true)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        let pararProdutos: (() => void) | undefined
        let versao = 0

        const pararAutenticacao = onAuthStateChanged(autenticacao, (usuario) => {
            pararProdutos?.()
            const versaoAtual = ++versao
            setProdutos([])
            setErro(null)
            setCarregando(Boolean(usuario))
            if (!usuario) return

            pararProdutos = observarProdutos(usuario.uid, (dados) => {
                if (versaoAtual !== versao) return
                setProdutos(dados)
                setCarregando(false)
            }, (error) => {
                if (versaoAtual !== versao) return
                setProdutos([])
                setErro(error.message)
                setCarregando(false)
            })
        })

        return () => {
            ++versao
            pararAutenticacao()
            pararProdutos?.()
        }
    }, [])

    return { produtos, carregando, erro }
}
