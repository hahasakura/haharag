import { Fragment, Comment } from 'vue'
/** 展开可变长度的模板片段，跳过条件占位符。 */
export function childrenOf(nodes) {
  return nodes.flatMap((node) =>
    node.type === Fragment ? childrenOf(node.children) : node.type === Comment ? [] : [node]
  )
}
