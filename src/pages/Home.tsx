import { FC } from 'react';

import GovernmentSection from '@/components/home/GovernmentSection';
import Hero from '@/components/home/Hero';
import NewsSection from '@/components/home/NewsSection';
import ServicesSection from '@/components/home/ServicesSection';
import TimelineSection from '@/components/home/TimelineSection';
import WeatherMapSection from '@/components/home/WeatherMapSection';
import { Reveal } from '@/components/ui/Reveal';

const Home: FC = () => {
  return (
    <main className='grow'>
      <Hero />
      <Reveal>
        <ServicesSection />
      </Reveal>
      <Reveal className='cv-auto'>
        <TimelineSection />
      </Reveal>
      <Reveal className='cv-auto'>
        <WeatherMapSection />
      </Reveal>
      <Reveal className='cv-auto'>
        <NewsSection />
      </Reveal>
      <Reveal className='cv-auto'>
        <GovernmentSection />
      </Reveal>
    </main>
  );
};

export default Home;
