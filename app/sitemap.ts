import { MetadataRoute } from 'next';
import graphData from '@/data/generated/neural-graph.json';
import { NeuralGraphSchema } from '@/lib/data/schemas';
import { getCaseStudySlugs } from '@/lib/content/load-case-studies';
import { arcadeGames } from '@/src/data/arcadeGames';
import { allChapters, allTrips } from '@/src/data/travel';
import { categories as skiCategories, showcaseClips } from '@/src/data/ski';
import { canonicalSiteUrl } from '@/lib/siteAuthority';

export default function sitemap(): MetadataRoute.Sitemap {
  const graph = NeuralGraphSchema.parse(graphData);

  const staticPages = [
    '',
    '/frontier',
    '/neural-net',
    '/projects',
    '/code',
    '/resume',
    '/publications',
    '/archive',
    '/photography',
    '/photography/marine',
    '/photography/wild',
    '/travel',
    '/concerts',
    '/lineups',
    '/ideas',
    '/physiology',
    '/twin',
    '/twin/brain',
    '/timeline',
    '/case-studies',
    '/about',
    '/contact',
    '/life',
    '/athlete',
    '/field-notes',
    '/learning-trails',
    '/arcade',
  ];

  const staticEntries = staticPages.map((route) => ({
    url: canonicalSiteUrl(route),
    lastModified: new Date(),
    changeFrequency: route === '/frontier' ? 'daily' as const : 'weekly' as const,
    priority: route === '' ? 1 : route === '/frontier' ? 0.9 : 0.8,
  }));

  const projects = graph.nodes.filter((n) => n.type === 'project');
  const projectEntries = projects.map((project) => ({
    url: canonicalSiteUrl(`/projects/${project.slug}`),
    lastModified: project.updatedAt ? new Date(project.updatedAt) : new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  const caseStudySlugs = getCaseStudySlugs();
  const caseStudyEntries = caseStudySlugs.map((slug) => ({
    url: canonicalSiteUrl(`/case-studies/${slug}`),
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const travelEntries = [...allChapters(), ...allTrips()].map((page) => ({
    url: canonicalSiteUrl(`/travel/${page.id}`),
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }));

  const arcadeEntries = arcadeGames.map((game) => ({
    url: canonicalSiteUrl(`/arcade/${game.slug}`),
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // The ski pages once there is footage.
  const skiEntries = showcaseClips().length
    ? ['/photography/ski', ...skiCategories().map((cat) => `/photography/ski/${cat.slug}`)].map((route) => ({
        url: canonicalSiteUrl(route),
        lastModified: new Date(),
        changeFrequency: 'monthly' as const,
        priority: route === '/photography/ski' ? 0.7 : 0.5,
      }))
    : [];

  return [...staticEntries, ...projectEntries, ...caseStudyEntries, ...travelEntries, ...arcadeEntries, ...skiEntries];
}
