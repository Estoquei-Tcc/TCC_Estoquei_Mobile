import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import { autenticacao } from '@/services/Firebase'
import {
    guardarMovimento as guardarNoBanco,
    observarHistorico,
    MovimentoBanco,
    RegistroMovimento,
} from '@/services/Historico'

// observar = false evita ler todo o histórico quando a tela só precisa registrar movimentos
export function useHistorico(observar: boolean = true) {

    const [movimentacoes, setMovimentacoes] = useState<MovimentoBanco[]>([])
    const [carregando, setCarregando] = useState(observar)
    const [erro, setErro] = useState<string | null>(null)

    useEffect(() => {
        if (!observar) return

        let pararHistorico: (() => void) | undefined
        let versao = 0

        const pararAutenticacao = onAuthStateChanged(autenticacao, (usuario) => {
            pararHistorico?.()
            const versaoAtual = ++versao
            setMovimentacoes([])
            setErro(null)
            setCarregando(Boolean(usuario))
            if (!usuario) return

            pararHistorico = observarHistorico(usuario.uid, (dados) => {
                if (versaoAtual !== versao) return
                setMovimentacoes(dados)
                setCarregando(false)
            }, (error) => {
                if (versaoAtual !== versao) return
                setMovimentacoes([])
                setErro(error.message)
                setCarregando(false)
            })
        })

        return () => {
            ++versao
            pararAutenticacao()
            pararHistorico?.()
        }
    }, [observar])

    const guardarMovimento = async (registro: RegistroMovimento): Promise<void> => {
        await guardarNoBanco(registro)
    }

    return { movimentacoes, carregando, erro, guardarMovimento }
}
