import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  QrCode,
  ShoppingCart,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatIdr } from '../data/games';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    removeFromCart,
    walletBalance,
    checkoutCart,
    navigateLibrary,
  } = useStore();

  const [paymentMethod, setPaymentMethod] = useState<'saldo' | 'qris' | 'ewallet'>('saldo');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (!cartOpen) return null;

  const total = cart.reduce((sum, item) => sum + item.priceIdr, 0);
  const totalSavings = cart.reduce(
    (sum, item) => sum + (item.originalPriceIdr ? item.originalPriceIdr - item.priceIdr : 0),
    0
  );

  const handleCheckout = () => {
    const res = checkoutCart(paymentMethod);
    setFeedback(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70">
      <div className="flex h-full w-full max-w-md flex-col border-l border-black/60 bg-[#1b2838] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between bg-[#171a21] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-4 w-4 text-[#66c0f4]" />
            <h2 className="text-[15px] font-semibold tracking-wide text-white uppercase">
              KERANJANG BELANJA KAMU ({cart.length})
            </h2>
          </div>
          <button
            onClick={() => {
              setFeedback(null);
              setCartOpen(false);
            }}
            className="p-1 text-[#8f98a0] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {feedback?.ok ? (
            <div className="bg-[#16202d] p-6 text-center">
              <CheckCircle2 className="mx-auto h-11 w-11 text-[#59bf40]" />
              <h3 className="mt-3 text-[18px] font-semibold text-white">Pembayaran Berhasil!</h3>
              <p className="mt-1.5 text-[12px] text-[#c7d5e0]">{feedback.message}</p>
              <button
                onClick={() => {
                  setFeedback(null);
                  setCartOpen(false);
                  navigateLibrary();
                }}
                className="steam-btn-green mt-5 w-full rounded-[2px] py-2.5 text-[13px] font-semibold"
              >
                Buka Pustaka Saya
              </button>
            </div>
          ) : cart.length === 0 ? (
            <div className="bg-[#16202d] py-14 text-center">
              <p className="text-[14px] font-semibold text-white">Keranjang kamu masih kosong.</p>
              <p className="mt-1 text-[12px] text-[#8f98a0]">
                Tambahkan game atau Supporter Pack dari Etalase Toko.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {cart.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-[#16202d] p-2.5">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="h-14 w-24 shrink-0 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[13px] font-semibold text-white">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#8f98a0]">
                      {item.type === 'bundle' ? 'Paket Bundle' : 'Edisi Digital'}
                    </div>
                    <div className="mt-1 flex items-center gap-2">
                      {item.originalPriceIdr && (
                        <span className="text-[11px] text-[#738895] line-through">
                          {formatIdr(item.originalPriceIdr)}
                        </span>
                      )}
                      <span className="text-[12px] font-semibold text-[#beee11]">
                        {formatIdr(item.priceIdr)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    aria-label="Hapus item"
                    className="p-1.5 text-[#8f98a0] hover:text-white"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}

              {/* Payment Method */}
              <div className="mt-4 border-t border-white/10 pt-3.5">
                <div className="mb-2 text-[11px] font-bold tracking-wider text-[#8f98a0] uppercase">
                  METODE PEMBAYARAN (SIMULASI)
                </div>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('saldo')}
                    className={`flex w-full items-center justify-between p-2.5 text-left text-[12px] transition ${
                      paymentMethod === 'saldo'
                        ? 'bg-[#2a475e] text-white'
                        : 'bg-[#16202d] text-[#8f98a0]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <Wallet className="h-4 w-4 text-[#66c0f4]" />
                      Dompet WarungIndie
                    </span>
                    <span className="font-mono-tech text-[#beee11]">
                      {formatIdr(walletBalance)}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('qris')}
                    className={`flex w-full items-center justify-between p-2.5 text-left text-[12px] transition ${
                      paymentMethod === 'qris'
                        ? 'bg-[#2a475e] text-white'
                        : 'bg-[#16202d] text-[#8f98a0]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <QrCode className="h-4 w-4 text-[#59bf40]" />
                      QRIS Instan
                    </span>
                    <span className="text-[11px] text-[#66c0f4]">Bebas Biaya</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentMethod('ewallet')}
                    className={`flex w-full items-center justify-between p-2.5 text-left text-[12px] transition ${
                      paymentMethod === 'ewallet'
                        ? 'bg-[#2a475e] text-white'
                        : 'bg-[#16202d] text-[#8f98a0]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 font-semibold">
                      <CreditCard className="h-4 w-4 text-[#f5a623]" />
                      GoPay / OVO / DANA / VA
                    </span>
                    <span className="text-[11px] text-[#8f98a0]">Instan</span>
                  </button>
                </div>
              </div>

              {feedback && !feedback.ok && (
                <div className="bg-[#6b2626]/40 p-2.5 text-[12px] text-[#ffb3b3]">
                  {feedback.message}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && !feedback?.ok && (
          <div className="bg-[#16202d] p-4">
            {totalSavings > 0 && (
              <div className="mb-1 flex justify-between text-[12px] text-[#beee11]">
                <span>Hemat Diskon</span>
                <span className="font-mono-tech">-{formatIdr(totalSavings)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-[14px] font-semibold text-white">
              <span>Perkiraan Total</span>
              <span className="font-mono-tech text-[16px] text-white">{formatIdr(total)}</span>
            </div>
            <button
              onClick={handleCheckout}
              className="steam-btn-green mt-3.5 w-full rounded-[2px] py-2.5 text-[13px] font-semibold"
            >
              Lanjutkan Pembayaran
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
