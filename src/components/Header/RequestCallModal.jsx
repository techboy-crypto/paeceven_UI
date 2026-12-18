import { useState } from 'react';
import { PhoneCall, X } from 'lucide-react';
import { apiClient, extractApiError } from '../../api/client';
import { useToast } from '../../context/ToastContext';

export default function RequestCallModal({ isOpen, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState('Product inquiry');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setSubmitting(true);
    try {
      await apiClient.post('/callbacks/', {
        name: name.trim(),
        phone: phone.trim(),
        topic,
      });
      showToast({
        title: 'Callback scheduled',
        message: `Our specialists will reach out to ${phone.trim()} shortly regarding ${topic}.`,
      });
      setName('');
      setPhone('');
      onClose();
    } catch (err) {
      const { message } = extractApiError(err, 'Could not schedule callback.');
      showToast({ title: 'Callback error', message, type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[115] flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-200 animate-fade-slide">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close callback form"
          className="absolute top-4 right-4 p-1 text-gray-400 hover:text-gray-700 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-[#1B4289]/10 text-[#1B4289] flex items-center justify-center">
            <PhoneCall className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-[17px] font-bold text-gray-900">Request a Callback</h3>
            <p className="text-[12.5px] text-gray-500">
              Speak directly with our hardware team
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Your Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Samuel Otieno"
              className="w-full h-10 px-3.5 rounded-lg border border-gray-300 focus:border-[#1B4289] focus:ring-2 focus:ring-[#1B4289]/15 outline-none text-[13.5px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+254 700 123 456"
              className="w-full h-10 px-3.5 rounded-lg border border-gray-300 focus:border-[#1B4289] focus:ring-2 focus:ring-[#1B4289]/15 outline-none text-[13.5px]"
            />
          </div>
          <div>
            <label className="block text-[12.5px] font-semibold text-gray-700 mb-1">
              Topic
            </label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-gray-300 bg-white focus:border-[#1B4289] outline-none text-[13.5px]"
            >
              <option value="Product inquiry">Product inquiry &amp; specs</option>
              <option value="Bulk order quote">Bulk / corporate quotation</option>
              <option value="Order status">Order status &amp; delivery</option>
              <option value="Warranty & support">Warranty &amp; technical support</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full h-10 rounded-full bg-[#AC2629] hover:bg-[#8f1d20] disabled:opacity-60 text-white font-semibold text-[13.5px] transition-colors cursor-pointer"
          >
            {submitting ? 'Submitting...' : 'Submit Callback Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
