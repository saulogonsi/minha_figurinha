import React, { useState, useMemo } from 'react';
import { User, Negociacao, GlobalState, Message } from '../types';
import { ArrowLeft, MessageSquare, Send, DollarSign, CheckCircle, XCircle, ShoppingBag, ShieldCheck, HelpCircle } from 'lucide-react';

interface NegotiationScreenProps {
  currentUser: User;
  state: GlobalState;
  negotiationId: string;
  onUpdateState: (newState: GlobalState) => void;
  onGoBack: () => void;
  onPaymentCheckoutComplete: (nego: Negociacao) => void;
}

export const NegotiationScreen: React.FC<NegotiationScreenProps> = ({
  currentUser,
  state,
  negotiationId,
  onUpdateState,
  onGoBack,
  onPaymentCheckoutComplete
}) => {
  const [typedMessage, setTypedMessage] = useState('');
  const [showOfferInput, setShowOfferInput] = useState(false);
  const [offerValue, setOfferValue] = useState<number>(10);
  const [declineReason, setDeclineReason] = useState('');
  const [showDeclineBox, setShowDeclineBox] = useState(false);

  // Retrieve active conversation
  const nego = useMemo(() => {
    return state.negociacoes.find(n => n.id === negotiationId);
  }, [state.negociacoes, negotiationId]);

  if (!nego) {
    return (
      <div className="p-8 text-center text-white">
        <p className="text-sm">Erro: Chat de negociação não localizado.</p>
        <button onClick={onGoBack} className="mt-4 px-4 py-2 bg-green-600 rounded">Voltar</button>
      </div>
    );
  }

  const isSeller = currentUser.id === nego.sellerId;

  const handleSendMessage = (isOffer = false, amount?: number) => {
    if (!isOffer && !typedMessage.trim()) return;

    let textVal = typedMessage;
    if (isOffer && amount) {
      textVal = `💸 O comprador enviou uma proposta de preço no valor de R$ ${amount.toFixed(2).replace('.', ',')}`;
    }

    const newMsg: Message = {
      id: 'msg_' + Date.now(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: textVal,
      timestamp: new Date().toISOString(),
      isOffer: isOffer,
      offerAmount: amount
    };

    // Compose updated negotiation
    const updatedNego: Negociacao = {
      ...nego,
      currentOffer: isOffer ? amount : nego.currentOffer,
      status: isOffer ? 'proposta_enviada' : nego.status,
      lastMessage: textVal,
      messages: [...nego.messages, newMsg]
    };

    const updatedState = {
      ...state,
      negociacoes: state.negociacoes.map(n => n.id === nego.id ? updatedNego : n)
    };

    onUpdateState(updatedState);
    setTypedMessage('');
    setShowOfferInput(false);
  };

  const handleAcceptProposal = () => {
    const textVal = `✓ O vendedor aceitou a proposta de preço de R$ ${nego.currentOffer?.toFixed(2)}`;
    
    const systemMsg: Message = {
      id: 'sys_' + Date.now(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: textVal,
      timestamp: new Date().toISOString()
    };

    const updatedNego: Negociacao = {
      ...nego,
      status: 'aceita',
      lastMessage: textVal,
      messages: [...nego.messages, systemMsg]
    };

    onUpdateState({
      ...state,
      negociacoes: state.negociacoes.map(n => n.id === nego.id ? updatedNego : n)
    });
  };

  const handleDeclineProposal = () => {
    const textVal = `❌ O vendedor recusou a proposta do comprador.${declineReason ? ` Motivo: ${declineReason}` : ''}`;
    
    const systemMsg: Message = {
      id: 'sys_' + Date.now(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: textVal,
      timestamp: new Date().toISOString()
    };

    const updatedNego: Negociacao = {
      ...nego,
      status: 'recusada',
      lastMessage: textVal,
      messages: [...nego.messages, systemMsg]
    };

    onUpdateState({
      ...state,
      negociacoes: state.negociacoes.map(n => n.id === nego.id ? updatedNego : n)
    });

    setDeclineReason('');
    setShowDeclineBox(false);
  };

  const handlePayNow = () => {
    onPaymentCheckoutComplete(nego);
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case 'proposta_enviada': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'aceita': return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'recusada': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      case 'concluida': return 'bg-[#002776] text-blue-300 border-blue-400/30';
      default: return 'bg-white/5 text-gray-300 border-white/5';
    }
  };

  return (
    <div className="flex-1 py-8 px-4 max-w-4xl mx-auto w-full text-white">
      
      {/* Return link header */}
      <button
        onClick={onGoBack}
        className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-white mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar ao Painel Geral
      </button>

      {/* Main Glass Conversation interface */}
      <div className="bg-white/10 backdrop-blur-xl rounded-3xl border border-white/20 flex flex-col h-[70vh] shadow-2xl overflow-hidden relative">
        
        {/* TOP FIXED ANÚNCIO STICKY MODULE */}
        <div className="bg-black/40 border-b border-white/10 p-4 shrink-0 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-green-600 to-yellow-500 flex items-center justify-center font-black text-white text-lg">
              {nego.figurinhaNumber.split('-')[1] || '⚽'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-sm text-white">{nego.figurinhaName}</h3>
                <span className="font-mono text-[9px] text-[#FFDF00] tracking-wider uppercase font-extrabold bg-black/40 px-1.5 py-0.2 rounded">
                  {nego.figurinhaNumber}
                </span>
              </div>
              <p className="text-[10px] text-gray-400 mt-1">
                De: {nego.sellerName} | Valor original: <span className="font-bold text-green-400">R$ {nego.figurinhaPrice.toFixed(2)}</span>
              </p>
            </div>
          </div>

          <div className="text-right">
            <span className={`inline-block px-2.5 py-0.5 rounded text-[9px] font-black uppercase border ${getStatusBadgeColor(nego.status)}`}>
              {nego.status}
            </span>
            {nego.currentOffer && (
              <p className="text-[10px] text-[#FFDF00] mt-1">Oferta: <b>R$ {nego.currentOffer.toFixed(2)}</b></p>
            )}
          </div>
        </div>

        {/* MESSAGES SCROLL LIST */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-black/10">
          
          <div className="text-center font-bold tracking-wider text-[8px] text-gray-500 uppercase">
            🚪 Chat de Negociação de Preços Iniciado
          </div>

          {nego.messages.map((m) => {
            const isMe = m.senderId === currentUser.id;
            return (
              <div 
                key={m.id} 
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[8px] text-gray-500 mb-0.5 block font-bold uppercase select-none">
                  {isMe ? 'Você' : m.senderName}
                </span>
                
                <div className={`p-3 rounded-2xl text-xs max-w-sm leading-relaxed ${
                  m.isOffer 
                    ? 'bg-[#FFDF00]/10 text-[#FFDF00] border border-[#FFDF00]/20 font-bold'
                    : isMe 
                      ? 'bg-gradient-to-br from-[#009C3B]/80 to-[#009C3B]/60 text-white rounded-tr-none' 
                      : 'bg-black/35 text-gray-200 border border-white/10 rounded-2xl rounded-tl-none'
                }`}>
                  <p>{m.text}</p>
                </div>
                
                <span className="text-[7px] text-gray-500 block mt-0.5 font-mono">
                  {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })}
        </div>

        {/* DYNAMIC ACTION ALERTS AREA (PROPOSAL ACTIONS) */}
        {nego.status === 'proposta_enviada' && (
          <div className="p-4 bg-[#FFDF00]/5 border-t border-b border-[#FFDF00]/20 flex flex-col md:flex-row items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-yellow-300 font-medium">
              🔔 Uma proposta de lance no valor de <b className="text-green-300 text-sm">R$ {nego.currentOffer?.toFixed(2)}</b> está sob análise.
            </p>

            {isSeller ? (
              <div className="flex gap-2">
                <button
                  id="nego-accept-btn-chat"
                  onClick={handleAcceptProposal}
                  className="px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-[10px] font-black uppercase rounded-lg transition-colors cursor-pointer"
                >
                  Aceitar Proposta
                </button>
                <button
                  onClick={() => setShowDeclineBox(true)}
                  className="px-3 py-1.5 bg-rose-650 hover:bg-rose-800 text-white text-[10px] font-black uppercase rounded-lg transition-colors cursor-pointer"
                >
                  Recusar
                </button>
              </div>
            ) : (
              <span className="text-[10px] text-gray-400 italic">Aguardando decisão do vendedor...</span>
            )}
          </div>
        )}

        {/* DECLINE REASON MODAL BLOCK */}
        {showDeclineBox && (
          <div className="absolute inset-0 bg-black/90 flex flex-col justify-center p-6 z-20">
            <div className="max-w-md mx-auto w-full space-y-4">
              <h4 className="text-sm font-black text-rose-400 uppercase tracking-widest">Recusar Oferta de Lance?</h4>
              <p className="text-xs text-gray-400">Você pode opcionalmente justificar ao comprador o motivo de não abaixar tanto o preço.</p>
              
              <textarea
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
                placeholder="Ex prime: desculpe, essa figurinha é do Messi Brilhante e está impecável."
                className="w-full bg-[#020b22] border border-white/10 px-3 py-2 text-xs rounded-xl h-20 text-white focus:outline-none focus:border-red-500"
              />

              <div className="flex gap-2">
                <button
                  onClick={handleDeclineProposal}
                  className="flex-1 py-2 bg-red-600 text-white text-xs font-bold uppercase rounded-xl cursor-pointer"
                >
                  Confirmar Recusa
                </button>
                <button
                  onClick={() => setShowDeclineBox(false)}
                  className="flex-1 py-2 bg-white/5 text-gray-400 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Voltar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* DECISION OUTCOMES (BUYER CHECKOUT DECORATIONS) */}
        {nego.status === 'aceita' && !isSeller && (
          <div className="p-4 bg-green-500/10 border-t border-b border-green-500/25 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <p className="text-xs text-green-300 font-extrabold flex items-center gap-1.5">
              <CheckCircle className="w-5 h-5 text-green-400 shrink-0" /> Oferta Aceita! Conclua o pagamento de R$ {nego.currentOffer?.toFixed(2)} agora.
            </p>
            <button
              id="nego-checkout-confirm-btn"
              onClick={handlePayNow}
              className="px-4 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white text-xs font-black uppercase rounded-lg shadow-md cursor-pointer"
            >
              Comprar com Preço Especial
            </button>
          </div>
        )}

        {/* INPUT FORM FOOTER BAR */}
        <div className="p-3 bg-black/40 border-t border-white/10 flex items-center gap-2 shrink-0">
          
          {/* Propor pricing button for buyer */}
          {!isSeller && nego.status !== 'concluida' && nego.status !== 'aceita' && (
            <div className="relative">
              <button
                id="lego-nego-offer-trigger-btn"
                onClick={() => {
                  setShowOfferInput(!showOfferInput);
                  // prefill with price
                  setOfferValue(nego.currentOffer || Math.round(nego.figurinhaPrice * 0.9));
                }}
                className="p-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-blue-950 font-black text-xs hover:opacity-90 transition-all cursor-pointer block"
                title="Cadastrar Proposta"
              >
                <DollarSign className="w-4 h-4" />
              </button>

              {showOfferInput && (
                <div className="absolute bottom-14 left-0 w-60 bg-black/90 backdrop-blur-md border border-[#FFDF00]/30 rounded-2xl p-4 shadow-2xl z-30">
                  <h5 className="text-[10px] uppercase font-black text-yellow-400 mb-2">Sugerir Preço de Compra</h5>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-gray-400">R$</span>
                    <input
                      id="numerical-offer-input"
                      type="number"
                      step="0.50"
                      value={offerValue}
                      onChange={(e) => setOfferValue(Number(e.target.value))}
                      className="w-full bg-black/40 border border-white/15 px-2.5 py-1.5 text-xs text-white rounded-lg focus:outline-none focus:border-[#FFDF00]"
                    />
                  </div>
                  <p className="text-[9px] text-gray-500 mt-1.5 font-medium">Valor sugerido original: R$ {nego.figurinhaPrice.toFixed(2)}</p>
                  
                  <button
                    id="submit-offer-trigger-btn"
                    onClick={() => handleSendMessage(true, offerValue)}
                    className="w-full mt-3 py-1.5 bg-[#FFDF00] text-blue-950 font-black uppercase text-[10px] rounded-lg transition-colors cursor-pointer"
                  >
                    Enviar Proposta
                  </button>
                </div>
              )}
            </div>
          )}

          <input
            id="chat-text-input-field"
            type="text"
            value={typedMessage}
            onChange={(e) => setTypedMessage(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSendMessage(); }}
            placeholder="Digite sua resposta aqui para o outro colecionador..."
            className="flex-1 bg-black/50 border border-white/10 px-4 py-3 text-xs text-white rounded-2xl focus:outline-none focus:border-green-500 placeholder:text-gray-600"
          />

          <button
            id="chat-send-message-btn"
            onClick={() => handleSendMessage(false)}
            className="p-3 bg-[#009C3B] hover:bg-green-500 text-white rounded-xl transition-all cursor-pointer shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
};
