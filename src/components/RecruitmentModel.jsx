import { SectionHeading } from './ui'
import DigitalTwinCard from './DigitalTwinCard'
import HiringWarrantyCard from './HiringWarrantyCard'
import TalentPassportCard from './TalentPassportCard'

export default function RecruitmentModel() {
  return (
    <section id="ai-solutions" className="bg-white py-20 md:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading
          eyebrow="AI Solutions"
          title="Our Unique AI Model of Recruitment"
          subtitle="AI-powered intelligence combined with human-focused career development."
        />
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <DigitalTwinCard />
          <HiringWarrantyCard />
          <TalentPassportCard />
        </div>
      </div>
    </section>
  )
}
