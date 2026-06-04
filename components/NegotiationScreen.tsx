import { useState, useEffect, useRef } from 'react'
import { ArrowLeft, Send, DollarSign, Check, X, CheckCircle, Clock, Trophy } from 'lucide-react'
import type { Negociacao, Message, User } from '../types'
import { formatCurrency, formatDatetime, getNegotiationStatusLabel } from '../utils/format'
import { negociacaoService } from '../services/negociacao.service'

interface NegotiationScreenProps {
  negociacaoId: number
  currentUser: User
  onNavigate: (view: string) => void
  onCheckout: (negotiationId: number) => void
  onToast: (type: 'success' | 'error', msg: string) => void
}

const statusColors: Record<string, string> = {
  em_andamento: 'bg-blue-500/20 text-blue-300',
  proposta_enviada: 'bg-amber-500/20 text-amber-300',
  aceita: 'bg-green-500/20 text-green-300',
  recusada: 'bg-red-500/20 text-red-300',
  concluida: 'bg-emerald-500/20 text-emerald-300',
  cancelada: 'bg-slate-500/20 text-slate-300',
}

export function NegotiationScreen({
  negociacaoId,
  currentUser,
  onNavigate,
  onCheckout,
  onToast,
}: NegotiationScreenProps) {
  const [negociacao, setNegociacao] = useState<Negociacao | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [showOffer, setShowOffer] = useState(false)
  const [offerAmount, setOfferAmount] = useState('')
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectReason, setRejectReason] = useState('')
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const load = async () => {
      try {
        const data = await negociacaoService.get(negociacaoId)
        setNegociacao(data)
      } catch {
        onNavigate('comprador')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [negociacaoId, onNavigate])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [negociacao?.messages])

  const sendMessage = async () => {
    if (!message.trim() || !negociacao) return
    setSending(true)
    try {
      const msg = await negociacaoService.sendMessage(negociacaoId, message)
      setNegociacao({ ...negociacao, messages: [...negociacao.messages, msg] })
      setMessage('')
    } catch {
      onToast('error', 'Não foi possível enviar a mensagem.')
    } finally {
      setSending(false)
    }
  }

  const makeOffer = async () => {
    const amount = parseFloat(offerAmount)
    if (!amount || !negociacao) return
    setSending(true)
    try {
      const msg = await negociacaoService.makeOffer(negociacaoId, amount)
      setNegociacao({
        ...negociacao,
        messages: [...negociacao.messages, msg],
        current_offer: amount,
        status: 'proposta_enviada',
      })
      setShowOffer(false)
      setOfferAmount('')
      onToast('success', 'Proposta enviada!')
    } catch {
      onToast('error', 'Erro ao enviar proposta.')
    } finally {
      setSending(false)
    }
  }

  const acceptOffer = async () => {
    if (!negociacao) return
    setSending(true)
    try {
      const updated = await negociacaoService.acceptOffer(negociacaoId)
      setNegociacao(updated)
      onToast('success', 'Proposta aceita! Confirme a compra.')
    } catch {
      onToast('error', 'Erro ao aceitar proposta.')
    } finally {
      setSending(false)
    }
  }

  const rejectOffer = async () => {
    if (!negociacao) return
    setSending(true)
    try {
      const updated = await negociacaoService.rejectOffer(negociacaoId, rejectReason)
      setNegociacao(updated)
      setShowRejectModal(false)
      setRejectReason('')
      onToast('success', 'Proposta recusada.')
    } catch {
      onToast('error', 'Erro ao recusar proposta.')
    } finally {
      setSending(false)
    }
  }

  const isBuyer = negociacao?.buyer_id === currentUser.id

  if (loading || !negociacao) {
    return (
      <div className="min-h-screen pt-16 flex items-center justify-center" style={{ background: '#001a4a' }}>
        <div className="w-8 h-8 border-2 border-[#009C3B] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const renderMessage = (msg: Message) => {
    const isMe = msg.sender_id === currentUser.id
    return (
      <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} mb-3`}>
        <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
          {msg.is_offer ? (
            <div className="bg-[#FFDF00]/10 border border-[#FFDF00]/20 rounded-2xl p-3 text-center">
              <p className="text-[#FFDF00]/60 text-[10px] uppercase tracking-widest mb-1">Proposta de preço</p>
              <p className="text-[#FFDF00] font-black text-2xl">{formatCurrency(msg.offer_amount ?? 0)}</p>
              <p className="text-white/40 text-xs mt-1">enviada por {msg.sender_name}</p>
            </div>
          ) : (
            <div
              className={`px-4 py-2.5 rounded-2xl text-sm ${
                isMe
                  ? 'bg-gradient-to-r from-[#009C3B]/80 to-emerald-700/70 text-white rounded-tr-sm'
                  : 'bg-black/35 text-white/80 border border-white/10 rounded-tl-sm'
              }`}
            >
              {msg.text}
            </div>
          )}
          <span className="text-white/25 text-[9px] font-mono mt-1 px-1">
            {formatDatetime(msg.created_at)}
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-16 flex flex-col" style={{ background: 'linear-gradient(180deg, #001a4a 0%, #000d1f 100%)' }}>
      <div className="max-w-3xl mx-auto w-full px-4 py-4 flex-1 flex flex-col">
        <button
          onClick={() => onNavigate(isBuyer ? 'comprador' : 'vendedor')}
          className="flex items-center gap-2 text-white/50 hover:text-white text-sm mb-4 transition-colors"
        >
          <ArrowLeft size={16} />
          Voltar ao painel
        </button>

        <div className="bg-white/10 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden flex-1 flex flex-col">
          <div className="bg-black/40 p-4 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#009C3B]/30 to-[#002776]/30 flex items-center justify-center">
                <Trophy size={20} className="text-[#FFDF00]" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-white font-bold">{negociacao.figurinha_name}</p>
                  <span className="text-[#FFDF00] font-mono text-xs bg-[#FFDF00]/10 px-2 py-0.5 rounded-full">
                    #{negociacao.figurinha_number}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-white/40 text-xs">{negociacao.figurinha_selection}</p>
                  <span className="text-white/20">•</span>
                  <p className="text-green-400 text-xs font-bold">{formatCurrency(negociacao.figurinha_price)}</p>
                </div>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${statusColors[negociacao.status] ?? 'bg-white/10 text-white/50'}`}>
                {getNegotiationStatusLabel(negociacao.status)}
              </span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 min-h-64">
            <div className="flex items-center gap-2 justify-center mb-6">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-white/30 text-xs">Chat de Negociação Iniciado</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            {negociacao.messages.map(renderMessage)}
            <div ref={messagesEndRef} />
          </div>

          {negociacao.status === 'proposta_enviada' && (
            <div className="bg-[#FFDF00]/5 border-t border-[#FFDF00]/10 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-[#FFDF00]" />
                  <p className="text-[#FFDF00]/80 text-sm">
                    Proposta: <strong>{formatCurrency(negociacao.current_offer ?? 0)}</strong>
                  </p>
                </div>
                {!isBuyer ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => setShowRejectModal(true)}
                      disabled={sending}
                      className="px-4 py-2 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 text-sm font-bold hover:bg-red-500/30 transition-colors"
                    >
                      Recusar
                    </button>
                    <button
                      onClick={acceptOffer}
                      disabled={sending}
                      className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-green-500/20 border border-green-500/30 text-green-300 text-sm font-bold hover:bg-green-500/30 transition-colors"
                    >
                      <Check size={14} />
                      Aceitar
                    </button>
                  </div>
                ) : (
                  <p className="text-white/40 text-xs flex items-center gap-1">
                    <Clock size={12} />
                    Aguardando resposta do vendedor
                  </p>
                )}
              </div>
            </div>
          )}

          {negociacao.status === 'aceita' && isBuyer && (
            <div className="bg-green-500/10 border-t border-green-500/20 p-4">
              <div className="flex items-center gap-3">
                <CheckCircle size={20} className="text-green-400" />
                <div className="flex-1">
                  <p className="text-green-300 font-bold text-sm">Proposta aceita!</p>
                  <p className="text-white/40 text-xs">Valor acordado: {formatCurrency(negociacao.current_offer ?? negociacao.figurinha_price)}</p>
                </div>
                <button
                  onClick={() => onCheckout(negociacao.id)}
                  className="px-4 py-2 rounded-xl text-white font-bold text-sm"
                  style={{ background: 'linear-gradient(135deg, #009C3B, #007a2f)' }}
                >
                  Confirmar compra
                </button>
              </div>
            </div>
          )}

          {['em_andamento', 'proposta_enviada', 'aceita'].includes(negociacao.status) && (
            <div className="bg-black/40 border-t border-white/10 p-3">
              {showOffer && (
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    placeholder="Digite o valor da proposta"
                    value={offerAmount}
                    onChange={(e) => setOfferAmount(e.target.value)}
                    className="flex-1 bg-white/5 border border-[#FFDF00]/30 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-[#FFDF00]"
                  />
                  <button
                    onClick={makeOffer}
                    disabled={!offerAmount || sending}
                    className="px-4 py-2 rounded-xl bg-amber-500/20 border border-amber-500/30 text-amber-400 font-bold text-sm hover:bg-amber-500/30 disabled:opacity-40 transition-colors"
                  >
                    Enviar proposta
                  </button>
                  <button onClick={() => setShowOffer(false)} className="p-2 text-white/40 hover:text-white">
                    <X size={16} />
                  </button>
                </div>
              )}
              <div className="flex items-center gap-2">
                {isBuyer && (
                  <button
                    onClick={() => setShowOffer(!showOffer)}
                    className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-500/20 text-amber-400 text-xs font-bold hover:from-amber-500/30 transition-all"
                  >
                    <DollarSign size={14} />
                    Proposta
                  </button>
                )}
                <input
                  type="text"
                  placeholder="Digite uma mensagem..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
                  className="flex-1 bg-white/5 border border-white/15 rounded-xl px-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#009C3B]"
                />
                <button
                  onClick={sendMessage}
                  disabled={!message.trim() || sending}
                  className="p-2.5 rounded-xl bg-[#009C3B] text-white hover:bg-[#007a2f] disabled:opacity-40 transition-colors"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {showRejectModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowRejectModal(false)}
        >
          <div
            className="bg-[#001a4a] border border-white/10 rounded-2xl p-6 w-full max-w-sm"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-white font-bold mb-3">Recusar proposta</h3>
            <textarea
              placeholder="Motivo ou sugestão de novo valor (opcional)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              className="w-full bg-white/5 border border-white/15 rounded-xl px-3 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-red-500 h-24 resize-none"
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowRejectModal(false)}
                className="flex-1 py-2.5 rounded-xl bg-white/10 text-white/70 font-bold text-sm"
              >
                Cancelar
              </button>
              <button
                onClick={rejectOffer}
                disabled={sending}
                className="flex-1 py-2.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-sm hover:bg-red-500/30 transition-colors"
              >
                Confirmar recusa
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
