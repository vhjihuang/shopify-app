import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import {
  Page,
  Layout,
  Text,
  Card,
  BlockStack,
  EmptyState,
  ResourceList,
  ResourceItem
} from "@shopify/polaris";
import { authenticate } from "../shopify.server";

    // Loader 函数：获取产品数据
    export const loader = async ({ request }: LoaderFunctionArgs) => {
      const { admin } = await authenticate.admin(request);

      // GraphQL 查询：获取产品ID、标题、handle和featuredImage
      const PRODUCTS_QUERY = `#graphql
        query Products {
          products(first: 10) {
            nodes {
              id
              title
              handle
              featuredImage {
                url
                altText
              }
              tags
            }
          }
        }
      `;

      try {
        const response = await admin.graphql(PRODUCTS_QUERY);
        
        if ('errors' in response && response.errors) {
          console.error("GraphQL Errors:", response.errors);
          return Response.json({ products: [] }, { status: 500 });
        }

        const data = await response.json();
        const products = data.data.products.nodes;
        console.log("Products:", products);
        return Response.json({ products });
      } catch (error) {
        console.error("Error fetching products:", error);
        return Response.json({ products: [] }, { status: 500 });
      }
    };

    // Index 组件：渲染产品列表
    export default function Index() {
      const { products } = useLoaderData<typeof loader>();

      return (
        <Page title="简易产品标签编辑器">
          <Layout>
            <Layout.Section>
              <Card>
                <BlockStack gap="500">
                  <Text as="h2" variant="headingMd">
                    产品列表
                  </Text>
                  {products?.length === 0 ? (
                    <EmptyState
                      heading="没有找到产品"
                      image="https://cdn.shopify.com/s/files/1/0262/4071/2726/files/emptystate-files.png"
                    >
                      <Text as="p">请在您的 Shopify 商店中添加一些产品。</Text>
                    </EmptyState>
                  ) : (
                    <ResourceList
                      resourceName={{ singular: "product", plural: "products" }}
                      items={products}
                      renderItem={(product) => {
                        const { id, title, handle } = product;

                        const url = `/products/${handle}`; // 创建产品URL

                        return (
                          <ResourceItem id={id} name={title} url={url}>
                            {/* 使用 url 属性 */}
                            <h3>
                              <Text as="span" variant="bodyMd" fontWeight="bold">
                                {title}
                              </Text>
                            </h3>
                          </ResourceItem>
                        );
                      }}
                    />
                  )}
                </BlockStack>
              </Card>
            </Layout.Section>
          </Layout>
        </Page>
      );
    }
