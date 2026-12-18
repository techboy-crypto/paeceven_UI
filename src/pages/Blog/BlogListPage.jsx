import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { apiClient, unwrapData } from '../../api/client';
import { mapBlogPostFromApi } from '../../api/mappers';

export default function BlogListPage() {
  const [categories, setCategories] = useState(['All articles']);
  const [selectedCategory, setSelectedCategory] = useState('All articles');
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/blog/categories/')
      .then((res) => {
        if (!cancelled) {
          const names = (unwrapData(res) || []).map((c) => c.name);
          setCategories(['All articles', ...names]);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    const params = { page_size: 24 };
    if (selectedCategory !== 'All articles') {
      params.category = selectedCategory;
    }
    apiClient
      .get('/blog/posts/', { params })
      .then((res) => {
        if (!cancelled) {
          setPosts((unwrapData(res)?.items || []).map(mapBlogPostFromApi));
        }
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCategory]);

  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-4">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium">Blog</span>
      </nav>

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <h1 className="text-[34px] sm:text-[42px] font-extrabold text-gray-900 tracking-tight leading-none">
          Blog
        </h1>
        <p className="text-[14px] text-gray-500 max-w-md">
          Buying guides, reviews and setup help from the team that tests the gear we sell.
        </p>
      </div>

      {/* Category Underline Tabs */}
      <div className="flex items-center gap-6 border-b border-gray-200 mb-8 overflow-x-auto">
        {categories.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`pb-3 text-[13.5px] font-semibold border-b-2 whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? 'border-[#AC2629] text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-900'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((idx) => (
            <div key={idx} className="h-72 rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : (
        <>
          {/* Featured Article Split Layout */}
          {featured && (
            <section className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-8 items-center mb-12">
              <Link
                to={`/blog/${featured.slug}`}
                className="block aspect-[16/10] rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 group"
              >
                <img
                  src={featured.image}
                  alt={featured.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </Link>

              <div>
                <span className="text-[12.5px] font-bold text-[#AC2629]">
                  {featured.category}
                </span>
                <h2 className="text-[26px] sm:text-[32px] font-extrabold text-gray-900 leading-tight mt-1 mb-3">
                  <Link
                    to={`/blog/${featured.slug}`}
                    className="hover:text-[#1B4289] transition-colors"
                  >
                    {featured.title}
                  </Link>
                </h2>
                <p className="text-[14.5px] text-gray-600 leading-relaxed mb-4">
                  {featured.excerpt}
                </p>
                <div className="flex items-center gap-4 text-[12.5px] text-gray-400 mb-5">
                  <span>{featured.date}</span>
                  <span>•</span>
                  <span>{featured.readTime}</span>
                </div>
                <Link
                  to={`/blog/${featured.slug}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1B4289] hover:bg-[#14336b] text-white text-[13px] font-semibold transition-colors"
                >
                  Read More
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </section>
          )}

          {/* Remaining Article Cards Grid */}
          {rest.length > 0 && (
            <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rest.map((post) => (
                <article
                  key={post.id}
                  className="rounded-2xl border border-gray-200 bg-white overflow-hidden flex flex-col group hover:shadow-md transition-shadow"
                >
                  <Link
                    to={`/blog/${post.slug}`}
                    className="aspect-[16/10] bg-gray-100 overflow-hidden block"
                  >
                    <img
                      src={post.image}
                      alt={post.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </Link>
                  <div className="p-5 flex-1 flex flex-col">
                    <span className="text-[12px] font-bold text-[#AC2629]">
                      {post.category}
                    </span>
                    <h3 className="text-[17px] font-bold text-gray-900 mt-1 mb-2 leading-snug">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="hover:text-[#1B4289] transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-[13px] text-gray-600 line-clamp-3 leading-relaxed mb-4">
                      {post.excerpt}
                    </p>
                    <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between text-[12px]">
                      <span className="text-gray-400">
                        {post.date} • {post.readTime}
                      </span>
                      <Link
                        to={`/blog/${post.slug}`}
                        className="font-semibold text-[#1B4289] hover:text-[#AC2629] inline-flex items-center gap-1"
                      >
                        Read More
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </section>
          )}
        </>
      )}
    </main>
  );
}
