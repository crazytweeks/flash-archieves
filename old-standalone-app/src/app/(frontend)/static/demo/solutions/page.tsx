import { ArchiveBlock } from '@/components/ArchiveBlock';
import { archiveBlockData } from '@/components/ArchiveBlock/ArchiveBlock.data';
import { CustomHero } from '@/components/CustomHero';
import { customHeroData } from '@/components/CustomHero/CustomHero.data';
import { FeatureSection } from '@/components/FeatureSection';
import { featureSectionData } from '@/components/FeatureSection/FeatureSection.data';

export default function MultisoftSolutionsPage() {
  return (
    <main className="flex flex-col">
      <CustomHero {...customHeroData.minimal_careers} />
      {/* Note: Reusing minimal style from careers but with solutions intent if needed. 
          Actually, I'll use a gradient one for impact. */}

      <ArchiveBlock {...archiveBlockData.multisoft_catalog} />

      <FeatureSection {...featureSectionData.product_focus} />
    </main>
  );
}
