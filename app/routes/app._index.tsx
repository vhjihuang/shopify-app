// 类型导入
import type { LoaderFunctionArgs } from "@remix-run/node";

// React Router Hooks导入
import { useLoaderData } from "@remix-run/react";

// Shopify Polaris UI组件导入
import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  Grid,
  Badge,
  Button,
  EmptyState,
  ResourceList,
  ResourceItem,
  TextField,
  InlineStack,
} from "@shopify/polaris";

// React核心Hooks导入
import { useState, useMemo, useCallback } from "react";

// 认证工具函数导入
import { authenticate } from "../shopify.server";

// 产品数据类型定义
interface Product {
  id: string;
  title: string;
  handle: string;
  featuredMedia?: {
    preview?: {
      image?: {
        url: string;
        altText?: string;
      };
    };
  };
  tags: string[];
}

// 统计数据类型定义
interface ProductStats {
  totalProducts: number;
  totalTags: number;
  productsWithTags: number;
}

// 服务器端数据获取函数
export const loader = async ({ request }: LoaderFunctionArgs) => {
  // 认证用户并获取admin API客户端
  const { admin } = await authenticate.admin(request);

  // 产品数据GraphQL查询
  const PRODUCTS_QUERY = `#graphql
    query Products {
      products(first: 50) {
        nodes {
          id
          title
          handle
          featuredMedia {
            preview {
              image {
                url
                altText
              }
            }
          }
          tags
        }
      }
    }
  `;

  try {
    // 执行GraphQL查询
    const response = await admin.graphql(PRODUCTS_QUERY);
    const data = await response.json();
    const products = data.data.products.nodes;

    // 计算统计数据
    const totalProducts = products.length;
    const allTags = products.flatMap((product: Product) => product.tags);
    const uniqueTags = [...new Set(allTags)];
    const productsWithTags = products.filter((product: Product) => 
      product.tags && product.tags.length > 0
    ).length;

    const stats: ProductStats = {
      totalProducts,
      totalTags: uniqueTags.length,
      productsWithTags
    };

    // 返回产品数据和统计数据
    return Response.json({ 
      products, 
      stats,
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    // 错误处理
    console.error("Error fetching products:", error);
    
    // 返回空数据
    return Response.json({ 
      products: [], 
      stats: { totalProducts: 0, totalTags: 0, productsWithTags: 0 },
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
};

// 主组件 - 应用程序仪表板
export default function Dashboard() {
  // 获取服务器端数据
  const { products, stats, timestamp } = useLoaderData<typeof loader>();

  // 搜索状态管理
  const [searchValue, setSearchValue] = useState("");

  // 搜索处理函数
  const handleSearchChange = useCallback(
    (newValue: string) => setSearchValue(newValue),
    []
  );

  // 清除搜索
  const handleClearSearch = useCallback(() => {
    setSearchValue("");
  }, []);

  // 过滤产品逻辑
  const filteredProducts = useMemo(() => {
    if (!searchValue.trim()) {
      return products;
    }

    const keyword = searchValue.toLowerCase();

    return products.filter((product: Product) =>
      product.title.toLowerCase().includes(keyword) ||
      product.tags.some((tag: string) => tag.toLowerCase().includes(keyword))
    );
  }, [products, searchValue]);

  // 获取最近产品（最多5个）
  const recentProducts = useMemo(() => {
    return filteredProducts.slice(0, 5);
  }, [filteredProducts]);

  // UI渲染
  return (
    <Page
      title="产品标签管理"
      subtitle={`欢迎使用产品标签编辑器 · 最后更新: ${new Date(timestamp).toLocaleString('zh-CN')}`}
    >
      <Layout>
        {/* 统计数据区域 */}
        <Layout.Section>
          <Grid>
            <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 3, xl: 3 }}>
              <Card>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">
                    总产品数
                  </Text>
                  <Text as="p" variant="headingLg" tone="subdued">
                    {stats.totalProducts}
                  </Text>
                </BlockStack>
              </Card>
            </Grid.Cell>
            <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 3, xl: 3 }}>
              <Card>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">
                    唯一标签数
                  </Text>
                  <Text as="p" variant="headingLg" tone="subdued">
                    {stats.totalTags}
                  </Text>
                </BlockStack>
              </Card>
            </Grid.Cell>
            <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 3, xl: 3 }}>
              <Card>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">
                    已标记产品
                  </Text>
                  <Text as="p" variant="headingLg" tone="subdued">
                    {stats.productsWithTags}
                  </Text>
                </BlockStack>
              </Card>
            </Grid.Cell>
            <Grid.Cell columnSpan={{ xs: 6, sm: 3, md: 3, lg: 3, xl: 3 }}>
              <Card>
                <BlockStack gap="200">
                  <Text as="h3" variant="headingSm">
                    标记覆盖率
                  </Text>
                  <Text as="p" variant="headingLg" tone="subdued">
                    {stats.totalProducts > 0 
                      ? `${Math.round((stats.productsWithTags / stats.totalProducts) * 100)}%`
                      : "0%"}
                  </Text>
                </BlockStack>
              </Card>
            </Grid.Cell>
          </Grid>
        </Layout.Section>

        {/* 快捷操作区域 */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <Text as="h2" variant="headingMd">
                快捷操作
              </Text>
              <InlineStack gap="300">
                <Button variant="primary" url="/app/products/bulk-edit">
                  批量编辑标签
                </Button>
                <Button variant="secondary" url="/app/products/import">
                  导入产品
                </Button>
                <Button variant="secondary" url="/app/tags/manage">
                  管理标签
                </Button>
                <Button variant="secondary" url="/app/analytics">
                  数据分析
                </Button>
              </InlineStack>
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* 搜索和筛选区域 */}
        <Layout.Section>
          <Card>
            <BlockStack gap="400">
              <InlineStack align="space-between">
                <Text as="h2" variant="headingMd">
                  产品管理
                </Text>
                <InlineStack gap="200">
                  <Badge tone={filteredProducts.length > 0 ? "success" : "critical"}>
                    {`${filteredProducts.length} 个产品`}
                  </Badge>
                  {searchValue && (
                    <Text as="span" variant="bodySm" tone="subdued">
                      搜索: "{searchValue}"
                    </Text>
                  )}
                </InlineStack>
              </InlineStack>

              <TextField
                label="搜索产品"
                type="search"
                value={searchValue}
                onChange={handleSearchChange}
                placeholder="输入产品名称或标签进行搜索..."
                autoComplete="off"
                clearButton
                onClearButtonClick={handleClearSearch}
              />
            </BlockStack>
          </Card>
        </Layout.Section>

        {/* 产品列表区域 */}
        <Layout.Section>
          {filteredProducts.length === 0 ? (
            <EmptyState
              heading={searchValue ? "未找到相关产品" : "没有找到产品"}
              image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
            >
              <Text as="p">
                {searchValue
                  ? `没有找到包含"${searchValue}"的产品，请尝试其他关键词。`
                  : "请在您的 Shopify 商店中添加一些产品。"}
              </Text>
            </EmptyState>
          ) : (
            <Card>
              <ResourceList
                resourceName={{ 
                  singular: "产品",
                  plural: "产品"
                }}
                items={recentProducts}
                renderItem={(product: Product) => {
                  const { id, title, handle } = product;
                  const url = `/app/products/${handle}`;

                  return (
                    <ResourceItem 
                      id={id}
                      name={title}
                      url={url}
                    >
                      <BlockStack gap="200">
                        <InlineStack align="space-between">
                          <Text as="h3" variant="headingSm">
                            {title}
                          </Text>
                          {product.tags && product.tags.length > 0 && (
                            <Badge tone="info">
                              {`${product.tags.length} 个标签`}
                            </Badge>
                          )}
                        </InlineStack>
                        
                        {product.tags && product.tags.length > 0 && (
                          <Text as="p" variant="bodySm" tone="subdued">
                            标签: {product.tags.slice(0, 3).join(", ")}
                            {product.tags.length > 3 && "..."}
                          </Text>
                        )}
                      </BlockStack>
                    </ResourceItem>
                  );
                }}
              />
              
              {filteredProducts.length > 5 && (
                 <BlockStack gap="300">
                   <Text as="p" variant="bodySm" tone="subdued">
                     显示前5个产品，共 {filteredProducts.length} 个产品
                   </Text>
                   <Button variant="primary" url="/app/products">
                     查看所有产品 ({filteredProducts.length})
                   </Button>
                 </BlockStack>
               )}
            </Card>
          )}
        </Layout.Section>
      </Layout>
    </Page>
  );
}