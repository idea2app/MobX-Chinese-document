import { action, computed, observable, runInAction } from 'mobx';

export type DocumentSearchEntry = Record<'title' | 'href' | 'description', string>;

export class DocumentSearchModel {
    @observable accessor query = '';
    @observable accessor entries: readonly DocumentSearchEntry[] = [];
    @observable accessor loading = false;
    @observable accessor error: string | undefined = undefined;
    loaded = false;

    constructor(readonly indexUrl: string) {}

    @action
    setEntries(entries: readonly DocumentSearchEntry[]) {
        this.entries = entries;
        this.loaded = true;
    }

    @action
    finishLoad = () => (this.loading = false);

    @action
    async load() {
        if (this.loaded || this.loading) return;

        this.loading = true;
        this.error = undefined;

        try {
            const response = await fetch(this.indexUrl);

            if (!response.ok)
                throw new Error(`搜索索引加载失败（HTTP ${response.status}）。`);

            const feed = new DOMParser().parseFromString(await response.text(), 'application/xml');
            if (feed.querySelector('parsererror')) throw new Error('搜索 RSS 格式无效。');

            const base = new URL(this.indexUrl, location.href);
            const entries = [...feed.querySelectorAll('channel > item')].map(item => {
                const title = item.querySelector('title')!.textContent!;
                const href = item.querySelector('link')!.textContent!;
                const description = item.querySelector('description')!.textContent!;
                const url = new URL(href, base);
                const { pathname, search, hash } = url;

                return { title, href: `${pathname}${search}${hash}`, description };
            });
            this.setEntries(entries);
        } catch (error) {
            runInAction(() => {
                this.error = error instanceof Error ? error.message : String(error);
            });
        } finally {
            this.finishLoad();
        }
    }

    @action
    search(query: string) {
        this.query = query;
    }

    @computed
    get results() {
        const query = this.query.trim().toLocaleLowerCase();

        if (!query) return [];

        const words = query.split(/\s+/u);

        return this.entries
            .filter(({ title, description }) => {
                const text = `${title} ${description}`.toLocaleLowerCase();

                return words.every(word => text.includes(word));
            })
            .map(entry => ({
                entry,
                titleMatches: words.filter(word =>
                    entry.title.toLocaleLowerCase().includes(word)
                ).length
            }))
            .sort((left, right) => right.titleMatches - left.titleMatches)
            .slice(0, 20)
            .map(({ entry: { description, ...entry } }) => {
                const match = description.toLocaleLowerCase().indexOf(words[0]);
                const start = Math.max(0, match - 40);

                return {
                    ...entry,
                    description: `${start ? '...' : ''}${description.slice(start, start + 180)}${
                        description.length > start + 180 ? '...' : ''
                    }`
                };
            });
    }
}
