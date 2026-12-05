import type { TranslationFunctions } from '$i18n/i18n-types';
import { PORTFOLIO_EN } from '$i18n-source/portfolio.en';
import enCatalog from '$i18n/locales/en.json';
import type {
  ProjectShowcaseProject,
} from '../../app/components/project-showcase/projectShowcaseProjects';
import { idlingProductI18nKey } from './idlingProductI18nKey';
import { resolveCatalogFromLl, typesafeIndexedListToArray } from './resolveEnCatalog';

export interface ShowcaseProjectCopy {
  title: string;
  description: string;
  type: string;
  features: string[];
}

type ShowcaseCatalog = Record<string, ShowcaseProjectCopy>;

function readEnglishShowcase(projectId: string): ShowcaseProjectCopy | undefined {
  const catalog = enCatalog.catalog?.showcase as ShowcaseCatalog | Record<string, unknown> | undefined;
  const raw = catalog?.[idlingProductI18nKey(projectId)];
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return undefined;
  }
  const row = raw as Record<string, unknown>;
  if (
    typeof row.title !== 'string' ||
    typeof row.description !== 'string' ||
    typeof row.type !== 'string' ||
    (typeof row.features !== 'object' && !Array.isArray(row.features))
  ) {
    return undefined;
  }
  return {
    title: row.title,
    description: row.description,
    type: row.type,
    features: typesafeIndexedListToArray(
      row.features as string[] | Record<string, string>
    ),
  };
}

export function withShowcaseCopy(
  project: ProjectShowcaseProject,
  ll?: TranslationFunctions
): ProjectShowcaseProject {
  const key = idlingProductI18nKey(project.id);
  const english = readEnglishShowcase(project.id) ?? {
    title: project.title,
    description: project.description,
    type: project.type,
    features: project.features,
  };

  if (!ll?.catalog?.showcase) {
    return { ...project, ...english };
  }

  const showcaseRoot = ll.catalog.showcase as Record<string, unknown>;
  const block = showcaseRoot[key];
  const resolved = resolveCatalogFromLl(english, block);

  return {
    ...project,
    title: resolved.title,
    description: resolved.description,
    type: resolved.type,
    features: resolved.features,
  };
}

/** Map stable English category ids to localized labels (ids must not be translated). */
export function buildPortfolioCategoryLabelById(
  ll: TranslationFunctions
): Record<string, string> {
  const localized = resolveCatalogFromLl(
    PORTFOLIO_EN,
    ll.portfolio as Record<string, unknown>
  );
  return Object.fromEntries(
    PORTFOLIO_EN.categories.map((enRow, index) => [
      enRow.id,
      localized.categories[index]?.label ?? enRow.label,
    ])
  );
}

export function resolvePortfolioCategoryLabel(
  categoryId: string,
  ll: TranslationFunctions
): string {
  return buildPortfolioCategoryLabelById(ll)[categoryId] ?? categoryId;
}