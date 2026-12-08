import { useState } from 'react';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { CashlessSection } from './components/CashlessSection';
import { ElectricitySection } from './components/ElectricitySection';
import { SeminarSection } from './components/SeminarSection';
import { ApplicationForm } from './components/ApplicationForm';
import { Footer } from './components/Footer';
import { PrivacyModal, SeminarModal } from './components/Modals';
import { ServiceInterest, SimulatorSelection } from './types/campaign';

export default function App() {
  const [seminarModalOpen, setSeminarModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const [presetServices, setPresetServices] = useState<ServiceInterest[]>(['electricity_high']);
  const [presetBillStatus, setPresetBillStatus] = useState<'あり' | 'なし' | undefined>(undefined);
  const [presetNote, setPresetNote] = useState<string | undefined>(undefined);
  const [presetVersion, setPresetVersion] = useState(0);

  const scrollToForm = () => {
    const el = document.getElementById('application');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleApplySimulator = (selection: SimulatorSelection) => {
    const segmentLabel =
      selection.segment === 'corporate_high'
        ? '工場・大型施設（高圧）'
        : selection.segment === 'corporate_low'
        ? '店舗・法人（低圧）'
        : '個人宅';

    setPresetServices(selection.interests);
    setPresetBillStatus(selection.hasBillReady ? 'あり' : 'なし');
    setPresetNote(`30秒診断より選択（区分：${segmentLabel}）。個別試算および詳細案内を希望します。`);
    setPresetVersion((v) => v + 1);
    scrollToForm();
  };

  const handleSelectServiceForForm = (services: ServiceInterest[], note?: string) => {
    setPresetServices(services);
    setPresetBillStatus(undefined);
    setPresetNote(note);
    setPresetVersion((v) => v + 1);
    scrollToForm();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FB] text-slate-900">
      <Header
        onOpenSeminar={() => setSeminarModalOpen(true)}
        onScrollToForm={scrollToForm}
      />

      <main className="flex-1">
        <HeroSection
          onApplySimulator={handleApplySimulator}
          onOpenSeminar={() => setSeminarModalOpen(true)}
        />

        <CashlessSection onSelectServiceForForm={handleSelectServiceForForm} />

        <ElectricitySection onSelectServiceForForm={handleSelectServiceForForm} />

        <SeminarSection onOpenSeminarModal={() => setSeminarModalOpen(true)} />

        <ApplicationForm
          presetServices={presetServices}
          presetBillStatus={presetBillStatus}
          presetNote={presetNote}
          presetVersion={presetVersion}
          onOpenPrivacy={() => setPrivacyModalOpen(true)}
        />
      </main>

      <Footer onOpenPrivacy={() => setPrivacyModalOpen(true)} />

      <SeminarModal
        open={seminarModalOpen}
        onClose={() => setSeminarModalOpen(false)}
      />

      <PrivacyModal
        open={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
    </div>
  );
}
