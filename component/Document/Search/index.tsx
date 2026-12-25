'use client';

import { observer } from 'mobx-react';
import {
    Button,
    CloseButton,
    Dialog,
    FormAdornment,
    FormAdornmentIcon,
    FormGhost,
    Icon,
    ListGroup,
    ListGroupItem,
    Placeholder
} from 'idea-react';
import { type ChangeEvent, Component, createRef } from 'react';

import { DocumentSearchModel } from './model';
import styles from './index.module.less';

export interface DocumentSearchProps {
    indexUrl: string;
}

@observer
export class DocumentSearch extends Component<DocumentSearchProps> {
    dialog = createRef<Dialog>();
    input = createRef<HTMLInputElement>();
    model = new DocumentSearchModel(this.props.indexUrl);

    componentDidMount() {
        document.addEventListener('keydown', this.handleShortcut);
    }

    componentWillUnmount() {
        document.removeEventListener('keydown', this.handleShortcut);
    }

    open = () => {
        this.dialog.current?.show();
        this.input.current?.focus();
        void this.model.load();
    };

    close = () => this.dialog.current?.close();

    handleSearch = ({ target: { value } }: ChangeEvent<HTMLInputElement>) =>
        this.model.search(value);

    handleShortcut = (event: KeyboardEvent) => {
        const { key, ctrlKey, metaKey } = event;

        if (key === 'Escape' && this.dialog.current?.open) {
            this.dialog.current.close();
        } else if ((ctrlKey || metaKey) && key.toLowerCase() === 'k') {
            event.preventDefault();
            if (!this.dialog.current?.open) this.open();
        }
    };

    renderSearchForm() {
        return (
            <header className="sticky-top z-2 bg-1 d-flex align-items-center gap-4 p-5 border-bottom">
                <FormAdornment className="flex-grow-1 min-w-0">
                    <FormAdornmentIcon name="search" aria-hidden="true" />
                    <FormGhost
                        ref={this.input}
                        type="search"
                        aria-label="搜索文档"
                        placeholder="搜索文档..."
                        value={this.model.query}
                        onChange={this.handleSearch}
                    />
                </FormAdornment>
                <CloseButton aria-label="关闭搜索" onClick={this.close} />
            </header>
        );
    }

    renderResults() {
        const { error, results, loading } = this.model;

        return error ? (
            <div className="my-5" role="alert">
                <p>{error}</p>
                <Button onClick={() => void this.model.load()}>重试</Button>
            </div>
        ) : loading ? (
            <div className="my-5" role="status">
                <p className="mb-4">正在加载搜索索引…</p>
                <Placeholder as="div" animation="wave" className="d-grid gap-3">
                    <Placeholder as="div" className="w-100" />
                    <Placeholder as="div" className="w-75" />
                    <Placeholder as="div" className="w-100" />
                    <Placeholder as="div" className="w-50" />
                </Placeholder>
            </div>
        ) : (
            <>
                <ListGroup as="ul" className="gap-2 my-5 list-unstyled" aria-label="搜索结果">
                    {results.map(({ href, title, description }) => (
                        <li key={href}>
                            <ListGroupItem
                                href={href}
                                className={`d-grid gap-1 rounded-5 p-4 text-wrap text-decoration-none fg-body ${styles.resultItem}`}
                                action
                                onClick={this.close}
                            >
                                <strong>{title}</strong>
                                <small className="fg-2 text-sm text-truncate">{description}</small>
                            </ListGroupItem>
                        </li>
                    ))}
                </ListGroup>
                {!results.length && <p role="status">未找到相关文档。</p>}
            </>
        );
    }

    render() {
        return (
            <>
                <div className="color-scheme-light order-3 lg:order-0 w-100 lg:w-auto flex-grow-1 min-w-0">
                    <Button
                        className="w-100 d-flex align-items-center gap-3 rounded-7 border bg-1 fg-2 px-4 py-3 text-sm text-start"
                        onClick={this.open}
                    >
                        <Icon name="search" aria-hidden="true" />
                        <span>搜索文档…</span>
                        <kbd className="ms-auto text-xs">Ctrl K</kbd>
                    </Button>
                </div>
                <Dialog
                    ref={this.dialog}
                    className={`${styles.dialog} p-0 overflow-y-auto`}
                    aria-label="搜索文档"
                    theme="light"
                >
                    {this.renderSearchForm()}
                    <div className="px-5 pb-5">
                        {this.renderResults()}
                        <p className="fg-2 text-sm mb-0">
                            搜索全部文档。按 Ctrl/⌘ K 打开，按 Esc 关闭。
                        </p>
                    </div>
                </Dialog>
            </>
        );
    }
}
