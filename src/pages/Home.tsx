import { FC } from 'react';

import GovernmentSection from '@/components/home/GovernmentSection';
import Hero from '@/components/home/Hero';
import NewsSection from '@/components/home/NewsSection';
import ServicesSection from '@/components/home/ServicesSection';
import TimelineSection from '@/components/home/TimelineSection';
import WeatherMapSection from '@/components/home/WeatherMapSection';

const Home: FC = () => {
  return (
    <main className='grow'>
      <Hero />
      <ServicesSection />
      <div className='cv-auto'>
        <TimelineSection />
      </div>
      <div className='cv-auto'>
        <WeatherMapSection />
      </div>
      <div className='cv-auto'>
        <NewsSection />
      </div>
      <div className='cv-auto'>
        <GovernmentSection />
      </div>
    </main>
  );
};

export default Home;
