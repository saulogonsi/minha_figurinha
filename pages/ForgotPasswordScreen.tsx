import { useState } from 'react'
import { Mail, ArrowLeft, Trophy, CheckCircle } from 'lucide-react'
import { authService } from '../services/auth.service'

interface ForgotPasswordScreenProps {
  onNavigate: (view: string) => void
}

export function ForgotPasswordScreen({ onNavigate }: ForgotPasswordScreenProps) {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await authService.forgotPassword(email)
      setSent(true)
    } catch {
      setError('Não foi possível enviar o e-mail. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #001a4a 0%, #002776 50%, #003a1a 100%)' }}
    >
      <div className="absolute top-20 left-1/4 w-64 h-64 rounded-full opacity-20 blur-3xl" style={{ background: '#009C3B' }} />
      <div className="absolute bottom-20 right-1/4 w-64 h-64 rounded-full opacity-15 blur-3xl" style={{ background: '#FFDF00' }} />

      <div className="relative w-full max-w-md">
        <button
          onClick={() => onNavigate('login')}
          className="flex items-center gap-2 text-white/50 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft size={16} />
          <span className="text-sm">Voltar ao login</span>
        </button>

        <div className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl shadow-2xl overflow-hidden">
          <div
            className="p-5 flex items-center gap-3"
            style={{ background: 'linear-gradient(135deg, #002776, #009C3B)' }}
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Trophy size={20} className="text-[#FFDF00]" />
            </div>
            <div>
              <p className="text-white font-black text-base">MINHA <span className="text-[#FFDF00]">FIGURINHA</span></p>
              <p className="text-white/60 text-xs">Recuperação de senha</p>
            </div>
          </div>

          <div className="p-6">
            {sent ? (
              <div className="text-center py-4">
                <div className="w-16 h-16 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle size={32} className="text-green-400" />
                </div>
                <h2 className="text-white font-black text-xl mb-2">E-mail enviado!</h2>
                <p className="text-white/50 text-sm mb-6">
                  Se o endereço <span className="text-white font-semibold">{email}</span> estiver cadastrado, você receberá as instruções em instantes.
                </p>
                <p className="text-white/30 text-xs mb-5">Não recebeu? Verifique a pasta de spam.</p>
                <button
                  onClick={() => onNavigate('login')}
                  className="w-full py-3 rounded-xl text-white font-bold text-sm"
                  style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                >
                  Voltar ao login
                </button>
              </div>
            ) : (
              <>
                <h2 className="text-white font-black text-xl mb-1">Esqueci minha senha</h2>
                <p className="text-white/50 text-sm mb-5">
                  Informe seu e-mail e enviaremos um link para redefinir sua senha.
                </p>

                {error && (
                  <div className="mb-4 p-3 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-sm">
                    ❌ {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-white/50 mb-1.5">
                      E-mail cadastrado
                    </label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        type="email"
                        required
                        autoFocus
                        placeholder="seu@email.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full bg-white/5 border border-white/15 rounded-xl pl-9 pr-4 py-3 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B] focus:ring-1 focus:ring-[#009C3B]/30"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl font-black text-white text-sm transition-all disabled:opacity-50"
                    style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                  >
                    {loading ? 'Enviando...' : 'Enviar link de recuperação'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
