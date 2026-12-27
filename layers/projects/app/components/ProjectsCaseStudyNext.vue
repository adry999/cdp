<script setup lang="ts">
import { withArrow } from '#layers/core/shared/utils/text'
import { mapProjectCard, type MappedProject } from '#layers/projects/domain/mapProject'
import { selectRelatedProjects } from '#layers/projects/domain/projectList'
import { usePublishedProjects } from '#layers/projects/state/usePublishedProjects'

const props = defineProps<{ project: MappedProject }>()
const { t } = useI18n()
const siteLocale = useSiteLocale()
const localePath = useLocalePath()

const { projects: rows } = await usePublishedProjects()

// Three related projects (same service first), not the whole portfolio.
const otherProjects = computed(() =>
  selectRelatedProjects(
    (rows.value ?? []).map((row) => mapProjectCard(row, siteLocale.value)),
    props.project,
  ),
)
</script>

<template>
  <SiteSection inverted padding="lg">
    <template #label>
      <SectionLabel :label="t('caseStudy.sections.next')" inverted class="block" />
    </template>
    <h2 class="m-0 max-w-[22ch] text-[clamp(26px,3.4vw,40px)] font-semibold leading-[1.1] tracking-[-0.025em]">
      {{ t('caseStudy.nextTitle') }}
    </h2>
    <div class="mt-[clamp(20px,2.5vw,32px)]">
      <!-- No mailto: on purpose — the work email is never put into markup. -->
      <QualifierCta variant="signal" inverted :service="project.serviceTag ?? undefined">{{ t('caseStudy.cta') }}</QualifierCta>
    </div>
    <template v-if="otherProjects.length">
      <div class="mt-[clamp(40px,5vw,64px)] eyebrow text-muted-ink">
        {{ t('caseStudy.otherProjects') }}
      </div>
      <ul class="m-0 mt-3 list-none border-b border-hairline-ink p-0">
        <li v-for="other in otherProjects" :key="other.slug">
          <NuxtLink
            :to="localePath({ name: 'proiecte-slug', params: { slug: other.slug } })"
            class="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t border-hairline-ink py-4 text-on-inverse no-underline hover:text-signal"
          >
            <span class="text-[18px] font-medium tracking-[-0.01em]">{{ other.title }}</span>
            <span v-if="other.kind" class="eyebrow text-muted-ink">{{ withArrow(other.kind) }}</span>
          </NuxtLink>
        </li>
      </ul>
    </template>
  </SiteSection>
</template>
