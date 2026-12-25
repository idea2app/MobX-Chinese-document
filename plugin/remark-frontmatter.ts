interface MarkdownNode {
    type: string;
    children?: MarkdownNode[];
}

export const remarkRemoveFrontmatter = () => (tree: MarkdownNode) => {
    if (tree.children)
        tree.children = tree.children.filter(
            ({ type }) => type !== 'yaml' && type !== 'toml'
        );
};
