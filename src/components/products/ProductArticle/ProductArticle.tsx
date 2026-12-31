import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { renderInline } from "@/components/content/renderInline";
import styles from "./ProductArticle.module.css";

export type ProductArticleImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

export type ProductArticleBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "steps"; items: string[] }
  | {
      type: "project";
      image: ProductArticleImage;
      head: [string, string];
      rows: [string, string][];
      text: string;
      photos: ProductArticleImage[];
    };

export type ProductArticleContent = {
  sections: { heading: string; blocks: ProductArticleBlock[] }[];
  faq: { question: string; answer: string }[];
  relatedLinks: { heading: string; items: string[] };
};

function Photo({ image, sizes }: { image: ProductArticleImage; sizes: string }) {
  return (
    <figure className={styles.photo}>
      <Image src={image.src} alt={image.alt} width={image.width} height={image.height} sizes={sizes} />
      <figcaption>{image.caption}</figcaption>
    </figure>
  );
}

function Block({ block }: { block: ProductArticleBlock }) {
  switch (block.type) {
    case "paragraph":
      return <p>{renderInline(block.text)}</p>;
    case "list":
      return (
        <ul>
          {block.items.map((item) => <li key={item}>{renderInline(item)}</li>)}
        </ul>
      );
    case "steps":
      return (
        <ol>
          {block.items.map((item) => <li key={item}>{renderInline(item)}</li>)}
        </ol>
      );
    case "project":
      return (
        <>
          <div className={styles.project}>
            <Photo image={block.image} sizes="(max-width: 768px) 100vw, 400px" />
            <div>
              <table className={styles.table}>
                <thead>
                  <tr>{block.head.map((cell) => <th key={cell} scope="col">{cell}</th>)}</tr>
                </thead>
                <tbody>
                  {block.rows.map(([label, value]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      <td>{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p>{renderInline(block.text)}</p>
            </div>
          </div>
          <div className={styles.photoRow}>
            {block.photos.map((photo) => (
              <Photo key={photo.src} image={photo} sizes="(max-width: 768px) 100vw, 300px" />
            ))}
          </div>
        </>
      );
  }
}

/** Full-page product copy (H2 sections, reference project, FAQ, internal links) from a product's `article` field. */
export default async function ProductArticle({ article }: { article: ProductArticleContent }) {
  const t = await getTranslations("news");

  return (
    <div className={styles.article}>
      {article.sections.map((section) => (
        <section key={section.heading}>
          <h2>{section.heading}</h2>
          {section.blocks.map((block, index) => <Block key={index} block={block} />)}
        </section>
      ))}

      <section>
        <h2>{t("faqHeading")}</h2>
        <dl className={styles.faq}>
          {article.faq.map((item) => (
            <div key={item.question}>
              <dt>{item.question}</dt>
              <dd>{item.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>{article.relatedLinks.heading}</h2>
        <ul>
          {article.relatedLinks.items.map((item) => <li key={item}>{renderInline(item)}</li>)}
        </ul>
      </section>
    </div>
  );
}
