import { useState } from 'react'
import { X, Copy, QrCode, CreditCard, CheckCircle, ShoppingCart } from 'lucide-react'
import type { Figurinha } from '../types'
import { pedidoService } from '../services/pedido.service'
import { formatCurrency } from '../utils/format'

interface CheckoutModalProps {
  figurinha: Figurinha
  agreedPrice?: number
  onClose: () => void
  onSuccess: (pedidoId: number) => void
  onToast: (type: 'success' | 'error', msg: string) => void
}

type Step = 'payment' | 'processing' | 'success'
type Method = 'pix' | 'credit_card'

const PIX_KEY = '00020126580014BR.GOV.BCB.PIX013600000000-0000-0000-0000-00000000000052040000530398654071.005802BR5915Minha Figurinha6008Brasilia62070503***63041234'

export function CheckoutModal({ figurinha, agreedPrice, onClose, onSuccess, onToast }: CheckoutModalProps) {
  const [step, setStep] = useState<Step>('payment')
  const [method, setMethod] = useState<Method>('pix')
  const [pedidoId, setPedidoId] = useState<number | null>(null)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' })

  const price = agreedPrice ?? figurinha.price

  const copyPix = () => {
    navigator.clipboard.writeText(PIX_KEY)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleConfirm = async () => {
    setLoading(true)
    try {
      const pedido = await pedidoService.create({
        figurinha_id: figurinha.id,
        quantity: 1,
        payment_method: method,
      })
      setPedidoId(pedido.id)
      setStep('success')
      onToast('success', 'Pedido realizado com sucesso!')
    } catch {
      onToast('error', 'Erro ao processar pagamento. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const formatCard = (val: string) =>
    val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()

  const formatExpiry = (val: string) => {
    const d = val.replace(/\D/g, '').slice(0, 4)
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-[#001a4a] border border-white/10 rounded-3xl shadow-2xl w-full max-w-md animate-slide-up"
        onClick={e => e.stopPropagation()}
        onKeyDown={e => e.key === 'Escape' && onClose()}
      >
        {step === 'success' ? (
          <div className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto mb-5">
              <CheckCircle size={40} className="text-green-400" />
            </div>
            <h2 className="text-white font-black text-2xl mb-2">Pedido confirmado!</h2>
            <p className="text-white/50 text-sm mb-6">
              Seu pedido <span className="text-white font-bold">#{pedidoId}</span> foi criado.<br />
              O vendedor será notificado para envio.
            </p>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-5 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#009C3B]/20 flex items-center justify-center">
                  <ShoppingCart size={18} className="text-[#009C3B]" />
                </div>
                <div>
                  <p className="text-white font-bold text-sm">{figurinha.name}</p>
                  <p className="text-white/50 text-xs">{figurinha.selection} • #{figurinha.number}</p>
                </div>
                <p className="ml-auto text-[#009C3B] font-black">{formatCurrency(price)}</p>
              </div>
            </div>
            <button
              onClick={() => { onSuccess(pedidoId!); onClose() }}
              className="w-full py-3 rounded-2xl text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
            >
              Ver meus pedidos
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between p-5 border-b border-white/10">
              <h2 className="text-white font-black text-lg">Finalizar compra</h2>
              <button onClick={onClose} className="p-1.5 rounded-xl text-white/40 hover:text-white hover:bg-white/10 transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#009C3B]/20 flex items-center justify-center">
                  <ShoppingCart size={18} className="text-[#009C3B]" />
                </div>
                <div className="flex-1">
                  <p className="text-white font-bold text-sm">{figurinha.name}</p>
                  <p className="text-white/50 text-xs">{figurinha.selection} • #{figurinha.number}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#009C3B] font-black text-lg">{formatCurrency(price)}</p>
                  {agreedPrice && agreedPrice < figurinha.price && (
                    <p className="text-white/30 text-xs line-through">{formatCurrency(figurinha.price)}</p>
                  )}
                </div>
              </div>

              <div>
                <p className="text-white/40 text-[10px] uppercase tracking-widest mb-2">Forma de pagamento</p>
                <div className="grid grid-cols-2 gap-2">
                  {([
                    { id: 'pix', label: 'Pix', icon: <QrCode size={16} />, desc: 'Aprovação imediata' },
                    { id: 'credit_card', label: 'Cartão', icon: <CreditCard size={16} />, desc: 'Até 12x sem juros' },
                  ] as const).map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setMethod(opt.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        method === opt.id
                          ? 'bg-[#009C3B]/20 border-[#009C3B]/40 text-white'
                          : 'bg-white/5 border-white/10 text-white/50 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-1">{opt.icon}<span className="font-bold text-sm">{opt.label}</span></div>
                      <p className="text-[10px] opacity-60">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {method === 'pix' ? (
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-center">
                    <div className="w-32 h-32 bg-white rounded-xl flex items-center justify-center">
                      <QrCode size={80} className="text-[#001a4a]" />
                    </div>
                  </div>
                  <p className="text-white/50 text-xs text-center">Escaneie o QR Code ou copie a chave abaixo</p>
                  <button
                    onClick={copyPix}
                    className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border text-sm font-bold transition-all ${
                      copied
                        ? 'bg-green-500/20 border-green-500/30 text-green-400'
                        : 'bg-white/5 border-white/15 text-white/60 hover:bg-white/10'
                    }`}
                  >
                    <Copy size={14} />
                    {copied ? 'Copiado!' : 'Copiar código Pix'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Número do cartão</label>
                    <input
                      type="text"
                      placeholder="0000 0000 0000 0000"
                      value={card.number}
                      onChange={e => setCard({ ...card, number: formatCard(e.target.value) })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#009C3B] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Nome no cartão</label>
                    <input
                      type="text"
                      placeholder="NOME SOBRENOME"
                      value={card.name}
                      onChange={e => setCard({ ...card, name: e.target.value.toUpperCase() })}
                      className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#009C3B] uppercase"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">Validade</label>
                      <input
                        type="text"
                        placeholder="MM/AA"
                        value={card.expiry}
                        onChange={e => setCard({ ...card, expiry: formatExpiry(e.target.value) })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#009C3B] font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-white/40 text-[10px] uppercase tracking-widest mb-1.5">CVV</label>
                      <input
                        type="text"
                        placeholder="000"
                        maxLength={4}
                        value={card.cvv}
                        onChange={e => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                        className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#009C3B] font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              <button
                onClick={handleConfirm}
                disabled={loading || (method === 'credit_card' && (!card.number || !card.name || !card.expiry || !card.cvv))}
                className="w-full py-4 rounded-2xl text-white font-black text-base shadow-xl transition-all hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
                style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
              >
                {loading ? 'Processando...' : `Confirmar pagamento • ${formatCurrency(price)}`}
              </button>

              <p className="text-white/25 text-[10px] text-center">
                Pagamento seguro. Seus dados não são armazenados.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
