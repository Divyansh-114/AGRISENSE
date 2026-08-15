import React, { useState, useEffect } from 'react';
import { Newspaper, ChevronRight } from 'lucide-react';
import { getAgricultureNews } from '../services/newsService';
import { getGovernmentSchemes } from '../services/schemeService';
import { LoadingState, ErrorState } from '../components/StateIndicators';

export default function NewsSchemes() {
  const [activeTab, setActiveTab] = useState('news');
  const [loading, setLoading] = useState(true);
  const [news, setNews] = useState([]);
  const [schemes, setSchemes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const newsData = await getAgricultureNews();
        const schemeData = await getGovernmentSchemes();
        // Fallback to our mock data structure if the subagent's data differs
        setNews(newsData.length ? newsData : []);
        setSchemes(schemeData.length ? schemeData : []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingState message="Loading latest updates..." />;

  const featuredNews = news.find(n => n.featured) || news[0];
  const regularNews = news.filter(n => n.id !== featuredNews?.id);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <Newspaper className="w-6 h-6 text-primary-600" />
        <h2 className="text-xl font-bold text-slate-800">News & Schemes</h2>
      </div>
      <p className="text-slate-500 mb-6">Stay updated with latest agricultural news and government schemes.</p>

      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
        
        {/* Tabs */}
        <div className="flex border-b border-slate-200 mb-6 gap-6">
          <button 
            onClick={() => setActiveTab('news')}
            className={`pb-3 text-sm font-bold transition-colors border-b-2 ${activeTab === 'news' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Latest News
          </button>
          <button 
            onClick={() => setActiveTab('schemes')}
            className={`pb-3 text-sm font-bold transition-colors border-b-2 ${activeTab === 'schemes' ? 'border-primary-600 text-primary-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
          >
            Government Schemes
          </button>
        </div>

        {activeTab === 'news' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Featured */}
            {featuredNews && (
              <div className="group cursor-pointer">
                <div className="overflow-hidden rounded-2xl mb-4 h-64">
                  <img 
                    src={featuredNews.image} 
                    alt={featuredNews.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2 group-hover:text-primary-600 transition-colors">{featuredNews.title}</h3>
                <p className="text-slate-600 text-sm mb-4">{featuredNews.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">{featuredNews.date}</span>
                  <button className="bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors">
                    Read More
                  </button>
                </div>
              </div>
            )}

            {/* List */}
            <div className="space-y-6">
              {regularNews.map((item) => (
                <div key={item.id} className="flex gap-4 group cursor-pointer border-b border-slate-100 pb-6 last:border-0 last:pb-0">
                  <div className="w-24 h-24 shrink-0 overflow-hidden rounded-xl">
                    <img 
                      src={item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <h4 className="font-bold text-slate-800 mb-1 group-hover:text-primary-600 transition-colors line-clamp-2">{item.title}</h4>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-2">{item.description}</p>
                    <span className="text-xs text-slate-400 font-medium">{item.date}</span>
                  </div>
                </div>
              ))}
              
              <button className="text-primary-600 font-bold text-sm hover:text-primary-700 transition-colors flex items-center pt-2">
                View All News <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'schemes' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {schemes.map(scheme => (
              <div key={scheme.id} className="border border-slate-200 p-6 rounded-xl hover:border-primary-300 transition-colors">
                <h3 className="font-bold text-slate-800 mb-2">{scheme.title}</h3>
                <p className="text-sm text-slate-600 mb-4">{scheme.description}</p>
                <div className="bg-slate-50 p-3 rounded-lg text-sm mb-4 border border-slate-100">
                  <span className="font-semibold text-slate-700">Eligibility:</span> {scheme.eligibility}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500 font-medium">Deadline: {scheme.deadline}</span>
                  <button className="text-primary-600 font-semibold text-sm hover:text-primary-700">Apply Now</button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
