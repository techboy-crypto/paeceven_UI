import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiClient, unwrapData } from '../../api/client';
import { mapBlogPostFromApi } from '../../api/mappers';

export default function HomeBlogSection() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    apiClient
      .get('/blog/posts/', { params: { limit: 4 } })
      .then((res) => {
        if (!cancelled) {
          const items = (unwrapData(res)?.items || []).map(mapBlogPostFromApi);
          setPosts(items);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (posts.length === 0) return null;

  const featured = posts.find((p) => p.featured) || posts[0];
  const secondary = posts.filter((p) => p.id !== featured?.id).slice(0, 3);

  return (
    <section aria-label="From the blog" className="dt-container py-8">
      <div className="flex items-center justify-between gap-4 mb-5">
        <h2 className="text-[22px] sm:text-[26px] font-bold tracking-tight text-gray-900">
          From the <span className="text-[#AC2629]">blog</span>
        </h2>
        <Link
          to="/blog"
          className="text-[13px] font-semibold text-[#AC2629] hover:underline"
        >
          All articles →
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Left Featured Article */}
        {featured && (
          <Link to={`/blog/${featured.slug}`} className="group block">
            <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200 mb-3.5">
              <img
                src={featured.image}
                alt={featured.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <span className="text-[12px] font-semibold text-[#AC2629]">
              {featured.category}
            </span>
            <h3 className="text-[19px] font-bold text-gray-900 group-hover:text-[#1B4289] transition-colors mt-1 mb-2 leading-snug">
              {featured.shortTitle}
            </h3>
            <p className="text-[13.5px] text-gray-600 line-clamp-2 leading-relaxed mb-2.5">
              {featured.excerpt}
            </p>
            <div className="text-[12px] text-gray-400 flex items-center gap-3">
              <span>{featured.date}</span>
              <span>{featured.readTime}</span>
            </div>
          </Link>
        )}

        {/* Right 3 Stacked Horizontal Compact Cards */}
        <div className="divide-y divide-gray-200">
          {secondary.map((post) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className="group py-4 first:pt-0 last:pb-0 flex items-start gap-4"
            >
              <div className="w-32 sm:w-36 aspect-[16/10] rounded-lg overflow-hidden bg-gray-100 border border-gray-200 shrink-0">
                <img
                  src={post.image}
                  alt={post.title}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="min-w-0">
                <span className="text-[11.5px] font-semibold text-[#AC2629]">
                  {post.category}
                </span>
                <h3 className="text-[15px] font-bold text-gray-900 group-hover:text-[#1B4289] transition-colors mt-0.5 mb-1.5 leading-snug line-clamp-2">
                  {post.shortTitle}
                </h3>
                <div className="text-[12px] text-gray-400 flex items-center gap-3">
                  <span>{post.date}</span>
                  <span>{post.readTime}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
