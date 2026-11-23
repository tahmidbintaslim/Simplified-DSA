/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lesson Markdown is read from src/content at request time; ship it with the server.
  outputFileTracingIncludes: {
    // Every page that reads a lesson file: the lesson itself, its quiz page and the section exam.
    '/[lang]/[section]/[lesson]': ['./src/content/**/*.md'],
    '/[lang]/quizzes/**': ['./src/content/**/*.md'],
    '/[lang]/exams/[section]': ['./src/content/**/*.md'],
    '/mcp': ['./src/content/**/*.md'],
  },
};

export default nextConfig;
