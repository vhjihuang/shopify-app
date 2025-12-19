import type { LoaderFunctionArgs } from "@remix-run/node";
import { redirect } from "@remix-run/node";
import { Form, useLoaderData } from "@remix-run/react";

import { login } from "../../shopify.server";

import styles from "./styles.module.css";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const url = new URL(request.url);

  if (url.searchParams.get("shop")) {
    throw redirect(`/app?${url.searchParams.toString()}`);
  }

  return { showForm: Boolean(login) };
};

export default function App() {
  const { showForm } = useLoaderData<typeof loader>();

  return (
    <div className={styles.index}>
      <div className={styles.content}>
        <h1 className={styles.heading}>简易产品标签编辑器</h1>
        <p className={styles.text}>
          高效管理您的Shopify产品标签，提升产品可发现性和管理效率。
        </p>
        {showForm && (
          <Form className={styles.form} method="post" action="/auth/login">
            <label className={styles.label}>
              <span>Shopify 商店域名</span>
              <input className={styles.input} type="text" name="shop" />
              <span>例如：my-shop.myshopify.com</span>
            </label>
            <button className={styles.button} type="submit">
              开始使用
            </button>
          </Form>
        )}
        <ul className={styles.list}>
          <li>
            <strong>产品搜索</strong> - 快速查找和筛选产品
          </li>
          <li>
            <strong>标签管理</strong> - 高效编辑和管理产品标签
          </li>
          <li>
            <strong>批量操作</strong> - 支持多产品同时编辑
          </li>
        </ul>
      </div>
    </div>
  );
}
