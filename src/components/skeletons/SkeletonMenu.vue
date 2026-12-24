<template>
  <q-drawer
    v-if="store.layoutMode === LayoutMode.Default"
    v-model="menuOpen"
    show-if-above
    :class="$q.dark.isActive ? 'bg-grey-10' : 'bg-black text-white'"
    :mini="miniState"
    @mouseover="miniState = false"
    @mouseout="miniState = true"
    :breakpoint="300"
  >
    <q-scroll-area class="drawer-menu fit relative-position" dark>
      <q-item-label
        header
        class="text-caption text-white"
      >
        {{ $t('menu', 2) }}
      </q-item-label>
      <q-list v-if="linksList.length">
        <RecursiveMenuItem
          v-for="link in linksList"
          :key="link.title"
          :item="link"
        />
      </q-list>

      <q-inner-loading :showing="loadingMenu" dark />
    </q-scroll-area>
  </q-drawer>

  <nav v-else class="horizontal-menu" :aria-label="$t('mainMenu')">
    <div class="horizontal-menu__scroll">
      <div class="horizontal-menu__content row no-wrap items-center q-px-md q-gutter-sm">
        <template v-for="item in linksList" :key="item.title">
          <q-btn
            v-if="!item.subLinks?.length"
            flat
            no-caps
            :icon="item.icon"
            :label="item.title"
            :to="item.link"
            :class="{ 'horizontal-menu__active': isItemActive(item.link) }"
          />
          <q-btn-dropdown
            v-else
            flat
            no-caps
            :icon="item.icon"
            :label="item.title"
            :class="{ 'horizontal-menu__active': isItemActive(item.link, item.subLinks) }"
          >
            <q-list>
              <q-item
                v-for="child in item.subLinks"
                :key="child.title"
                v-close-popup
                clickable
                :to="child.link"
              >
                <q-item-section avatar>
                  <q-icon :name="child.icon" />
                </q-item-section>
                <q-item-section>{{ child.title }}</q-item-section>
              </q-item>
            </q-list>
          </q-btn-dropdown>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup lang="ts">
import RecursiveMenuItem from 'components/utils/RecursiveMenuItem.vue';

import { computed, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute } from 'vue-router';
import { systemStore } from 'stores/system';
import { LayoutMode } from 'src/util/Enums';
import { type MenuItem } from 'src/util/Interface';
import { useI18n } from 'vue-i18n';

const store = systemStore();
const route = useRoute();

const { t } = useI18n();
const { menuOpen } = storeToRefs(store);

const linksList = computed<MenuItem[]>(() => [
  {
    title: t('product', 2),
    icon: 'inventory_2',
    link: '/products',
  },
  {
    title: t('supplier', 2),
    icon: 'local_shipping',
    link: '/suppliers',
  },
  {
    title: t('client', 2),
    icon: 'person',
    link: '/clients',
  },
  {
    title: t('purchase', 2) + '/' + t('sale', 2),
    icon: 'shopping_cart',
    subLinks: [
      {
        title: t('purchase', 2),
        icon: 'shopping_cart_checkout',
        link: '/shoppings',
      },
      {
        title: t('sale', 2),
        icon: 'point_of_sale',
        link: '/sales',
      },
    ],
    defaultOpen: false,
  },
]);

const miniState = ref<boolean>(true);
const loadingMenu = ref<boolean>(false);

function isItemActive(link?: string, subLinks: MenuItem[] = []): boolean {
  const links: string[] = [
    ...(link ? [link] : []),
    ...subLinks.flatMap((item: MenuItem) => item.link ? [item.link] : []),
  ];

  return links.some((itemLink: string) =>
    route.path === itemLink || route.path.startsWith(`${itemLink}/`),
  );
}
</script>

<style scoped>
.horizontal-menu {
  background: var(--q-primary);
  border-top: 1px solid rgb(255 255 255 / 70%);
  color: white;
  display: block;
  flex: 0 0 auto;
  min-height: 52px;
  overflow: hidden;
  width: 100%;
  box-shadow: 0 2px 6px rgb(0 0 0 / 12%);
}

.horizontal-menu__scroll {
  display: flex;
  height: 52px;
  justify-content: center;
  min-height: 52px;
  overflow-x: auto;
  overflow-y: hidden;
  width: 100%;
}

.horizontal-menu__content {
  align-items: center;
  justify-content: center;
  min-width: max-content;
  min-height: 52px;
}

.horizontal-menu__active {
  background: rgb(255 255 255 / 16%);
}

.drawer-menu :deep(.q-list) {
  text-align: center;
}

.drawer-menu :deep(.q-item) {
  justify-content: center;
  padding-left: 0;
  padding-right: 0;
  text-align: center;
}

.drawer-menu :deep(.q-expansion-item__container),
.drawer-menu :deep(.q-expansion-item__content) {
  width: 100%;
}

.drawer-menu :deep(.q-expansion-item__header) {
  justify-content: center;
}

.drawer-menu :deep(.q-item__section--main) {
  flex: 0 0 auto;
  align-items: center;
  text-align: center;
}

.drawer-menu :deep(.q-item) {
  padding-left: 20px;
  justify-content: start;
}

.drawer-menu :deep(.q-item__section) {
  flex: 0 0 auto;
}

.drawer-menu :deep(.q-item__section--avatar) {
  min-width: 32px;
}

.drawer-menu :deep(.q-item__label--header) {
  box-sizing: border-box;
  display: block;
  padding: 6px 8px 6px 20px !important;
  text-align: left;
  width: 100%;
}

.drawer-menu :deep(.q-list > div),
.drawer-menu :deep(.q-list div[style]) {
  padding-left: 0 !important;
}
</style>
