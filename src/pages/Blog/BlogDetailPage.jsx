import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, ChevronRight, Clock, User } from 'lucide-react';
import { apiClient, unwrapData } from '../../api/client';
import { mapBlogPostFromApi } from '../../api/mappers';

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    apiClient
      .get(`/blog/posts/${slug}/`)
      .then((res) => {
        if (!cancelled) setPost(mapBlogPostFromApi(unwrapData(res)));
      })
      .catch(() => {
        if (!cancelled) setPost(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <main className="dt-container py-10">
        <div className="max-w-4xl mx-auto h-96 rounded-2xl bg-gray-100 animate-pulse" />
      </main>
    );
  }

  if (!post) {
    return (
      <main className="dt-container py-16 text-center">
        <h1 className="text-[24px] font-extrabold text-gray-900 mb-2">
          Article not found
        </h1>
        <Link
          to="/blog"
          className="inline-block mt-3 px-6 py-2.5 rounded-full bg-[#1B4289] text-white text-[13.5px] font-semibold"
        >
          Back to Blog
        </Link>
      </main>
    );
  }

  const related = post.relatedPosts || [];

  return (
    <main className="dt-container py-6">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[12.5px] text-gray-500 mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#1B4289]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/blog" className="hover:text-[#1B4289]">
          Blog
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-800 font-medium truncate max-w-[300px]">
          {post.shortTitle}
        </span>
      </nav>

      <article className="max-w-4xl mx-auto">
        <span className="inline-block px-3 py-1 rounded-full bg-[#AC2629]/10 text-[#AC2629] text-[12px] font-bold mb-3">
          {post.category}
        </span>

        <h1 className="text-[28px] sm:text-[38px] font-extrabold text-gray-900 leading-tight mb-4">
          {post.title}
        </h1>

        <div className="flex flex-wrap items-center gap-5 text-[13px] text-gray-500 mb-6 pb-5 border-b border-gray-200">
          <span className="inline-flex items-center gap-1.5">
            <User className="w-4 h-4 text-[#1B4289]" />
            {post.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-[#1B4289]" />
            {post.date}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#1B4289]" />
            {post.readTime}
          </span>
        </div>

        <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-gray-200 bg-gray-100 mb-8">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        <p className="text-[16px] text-gray-700 font-medium leading-relaxed mb-8">
          {post.excerpt}
        </p>

        <div className="space-y-8">
          {post.content.map((section) => (
            <section key={section.heading}>
              <h2 className="text-[21px] font-bold text-gray-900 mb-3">
                {section.heading}
              </h2>
              <div className="space-y-3 text-[15px] text-gray-600 leading-relaxed">
                {(section.paragraphs || []).map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-[12px] font-medium"
              >
                #{tag}
              </span>
            ))}
          </div>

          <Link
            to="/blog"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#1B4289] hover:text-[#AC2629]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to all articles
          </Link>
        </div>
      </article>

      {/* Related Guides */}
      {related.length > 0 && (
        <section className="mt-14 pt-8 border-t border-gray-200">
          <h2 className="text-[20px] font-bold text-gray-900 mb-5">
            More from our tech journal
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {related.map((item) => (
              <Link
                key={item.id}
                to={`/blog/${item.slug}`}
                className="rounded-xl border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow group"
              >
                <div className="aspect-[16/10] bg-gray-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <span className="text-[11.5px] font-bold text-[#AC2629]">
                    {item.category}
                  </span>
                  <h3 className="text-[14.5px] font-bold text-gray-900 mt-1 line-clamp-2 group-hover:text-[#1B4289]">
                    {item.title}
                  </h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
