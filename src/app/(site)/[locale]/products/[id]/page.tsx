import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { getProductsData } from "@/lib/data";
import {
  buildMetaDescription,
  getLocaleAlternates,
  getProductMetaTitle,
} from "@/lib/seo";
import Breadcrumb from "@/components/ui/Breadcrumb/Breadcrumb";
import ImageGallery from "@/components/ui/ImageGallery/ImageGallery";
import Button from "@/components/ui/Button/Button";
import JsonLd from "@/components/seo/JsonLd";
import ProductGrid from "@/components/products/ProductGrid";
import ProductArticle from "@/components/products/ProductArticle";
import { Link } from "@/i18n/navigation";
import { getCategoryByName, getCategoryPath } from "@/lib/categories";
import styles from "./page.module.css";
import PageGuide from "@/components/content/PageGuide";
import { getPageGuide } from "@/lib/guides";
import AiImageNotice from "@/components/ui/AiImageNotice/AiImageNotice";

export const revalidate = 3600;

export function generateStaticParams() {
  const data = getProductsData("en");
  return routing.locales.flatMap((locale) =>
    data.products.map((p: any) => ({ locale, id: String(p.id) }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const data = getProductsData(locale);
  const product = data.products.find((p: any) => String(p.id) === id);
  const t = await getTranslations("products");

  if (!product) {
    return {
      title: "Product Not Found",
      alternates: getLocaleAlternates(locale, `/products/${id}`),
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  if (product.article) {
    return {
      title: product.article.metaTitle,
      description: product.article.metaDescription,
      alternates: getLocaleAlternates(locale, `/products/${id}`),
    };
  }

  return {
    title: id === "19" ? t("preformMetaTitle") : getProductMetaTitle(product.name, getCategoryByName(locale, product.category)?.name),
    description: buildMetaDescription(
      id === "19" ? t("preformMetaDescription") : product.description,
      ...(product.bullets ?? []),
      getPageGuide(locale, `product-${id}`)?.intro,
    ),
    alternates: getLocaleAlternates(locale, `/products/${id}`),
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("products");
  const tCommon = await getTranslations("common");
  const data = getProductsData(locale);

  const product = data.products.find((p: any) => String(p.id) === id);

  if (!product) {
    notFound();
  }

  const category = getCategoryByName(locale, product.category);
  const relatedProducts = data.products
    .filter((p: any) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const productUrl = `https://lihe-preform.com/${locale}/products/${id}/`;

  if (product.article) {
    const { article } = product;
    const organizationId = "https://lihe-preform.com/#organization";
    const articleJsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Organization",
          "@id": organizationId,
          name: "Foshan Lihe Precision Machinery Co., Ltd.",
          alternateName: "LIHE Precision",
          url: "https://lihe-preform.com/en/",
          email: "sales@lihe-preform.com",
          telephone: "+886 938 198 675",
          address: {
            "@type": "PostalAddress",
            streetAddress:
              "Building B7, Shichuang Health Science and Technology Park, No. 1, Meitu 3rd Road, Hongsha Industrial Park Community, Shishan Town, Nanhai District",
            addressLocality: "Foshan",
            addressRegion: "Guangdong",
            addressCountry: "CN",
          },
        },
        {
          "@type": "Service",
          "@id": `${productUrl}#service`,
          name: product.name,
          serviceType: article.serviceType,
          description: article.serviceDescription,
          provider: { "@id": organizationId },
          url: productUrl,
          image: product.images.map((img: { src: string }) => `https://lihe-preform.com${img.src}`),
        },
        {
          "@type": "FAQPage",
          "@id": `${productUrl}#faq`,
          mainEntity: article.faq.map((item: { question: string; answer: string }) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
          })),
        },
      ],
    };

    return (
      <div className={styles.page}>
        <JsonLd data={articleJsonLd} />
        <div className={styles.container}>
          <Breadcrumb
            items={[
              { label: tCommon("breadcrumbHome"), href: "/" },
              { label: t("title"), href: "/products" },
              ...(category
                ? [{ label: product.category, href: getCategoryPath(category.slug) }]
                : []),
              { label: product.name },
            ]}
          />
          <header className={styles.articleHeader}>
            {category && (
              <Link href={getCategoryPath(category.slug)} className={styles.categoryBadge}>
                {product.category}
              </Link>
            )}
            <h1 className={styles.productName}>{article.h1}</h1>
            <p className={styles.description}>{product.description}</p>
            <div>
              <Button href={`/contact/?product=${product.id}`} variant="primary" size="lg">
                {t("requestQuote")}
              </Button>
            </div>
          </header>
          <ProductArticle article={article} />
          {relatedProducts.length > 0 && (
            <section className={styles.related}>
              <h2 className={styles.relatedTitle}>{t("relatedProducts")}</h2>
              <ProductGrid products={relatedProducts} viewDetailsLabel={t("viewDetails")} />
              <AiImageNotice />
            </section>
          )}
        </div>
      </div>
    );
  }

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: String(product.id),
    mpn: String(product.id),
    category: product.category,
    url: productUrl,
    description: product.description,
    image: product.images.map(
      (img: any) => `https://lihe-preform.com${img.src}`
    ),
    brand: {
      "@type": "Brand",
      name: "Lihe Precision",
    },
    manufacturer: {
      "@type": "Organization",
      name: "Foshan Lihe Precision Machinery Co.,Ltd.",
    },
    ...(product.specifications && {
      additionalProperty: product.specifications.map((row: { label: string; value: string }) => ({
        "@type": "PropertyValue",
        name: row.label,
        value: row.value,
      })),
    }),
  };

  const videoJsonLd = product.video && {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: product.name,
    description: product.video.caption,
    thumbnailUrl: `https://lihe-preform.com${product.video.poster}`,
    contentUrl: `https://lihe-preform.com${product.video.src}`,
    uploadDate: product.video.uploadDate,
    duration: product.video.duration,
  };

  return (
    <div className={styles.page}>
      <JsonLd data={productJsonLd} />
      {videoJsonLd && <JsonLd data={videoJsonLd} />}
      <div className={styles.container}>
        <Breadcrumb
          items={[
            { label: tCommon("breadcrumbHome"), href: "/" },
            { label: t("title"), href: "/products" },
            ...(category
              ? [{ label: product.category, href: getCategoryPath(category.slug) }]
              : []),
            { label: product.name },
          ]}
        />

        <div className={styles.layout}>
          <div className={styles.galleryColumn}>
            {product.video ? (
              <figure className={styles.video}>
                <video
                  controls
                  muted
                  playsInline
                  preload="none"
                  poster={product.video.poster}
                  width={product.video.width}
                  height={product.video.height}
                  aria-label={product.video.caption}
                >
                  <source src={product.video.src} type="video/mp4" />
                </video>
                <figcaption>{product.video.caption}</figcaption>
              </figure>
            ) : (
              <>
                <ImageGallery images={product.images} />
                <AiImageNotice />
              </>
            )}
          </div>

          <div className={styles.infoColumn}>
            {category ? (
              <Link href={getCategoryPath(category.slug)} className={styles.categoryBadge}>
                {product.category}
              </Link>
            ) : (
              <span className={styles.categoryBadge}>{product.category}</span>
            )}
            <h1 className={styles.productName}>{product.name}</h1>
            <p className={styles.description}>{id === "19" ? t("preformIntro") : product.description}</p>
            {id === "19" ? (
              <table className={styles.specifications}>
                <caption>{t("preformSpecificationsTitle")}</caption>
                <tbody>
                  {(t.raw("preformSpecifications") as { label: string; value: string }[]).map((row) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : product.specifications ? (
              <table className={styles.specifications}>
                <caption>{t("projectSpecificationsTitle")}</caption>
                <tbody>
                  {product.specifications.map((row: { label: string; value: string }) => (
                    <tr key={row.label}>
                      <th scope="row">{row.label}</th>
                      <td>{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : product.bullets && product.bullets.length > 0 && (
              <ul className={styles.bulletList}>
                {product.bullets.map((bullet: string) => (
                  <li key={bullet} className={styles.bulletItem}>{bullet}</li>
                ))}
              </ul>
            )}
            {product.pilotMoldOffer && (
              <div className={styles.pilotOffer}>
                <h2>{t("pilotMoldTitle")}</h2>
                <p>{t("pilotMoldText")}</p>
              </div>
            )}
            <div className={styles.actions}>
              <Button href={`/contact/?product=${product.id}`} variant="primary" size="lg">
                {t("requestQuote")}
              </Button>
            </div>
            {id === "19" && (
              <div className={styles.quoteChecklist}>
                <h2>{t("preformQuoteTitle")}</h2>
                <p>{t("preformQuoteChecklist")}</p>
                <Link href="/equipment/qc/">{t("preformQualityLink")}</Link>
              </div>
            )}
            <p className={styles.directContact}>{t("directContact")}</p>
          </div>
        </div>

        {product.features && (
          <section className={styles.features}>
            <h2 className={styles.sectionTitle}>{t("projectFeaturesTitle")}</h2>
            <div className={styles.featureGroups}>
              {product.features.map((group: { title: string; items: string[] }) => (
                <div key={group.title} className={styles.featureGroup}>
                  <h3>{group.title}</h3>
                  <ul className={styles.bulletList}>
                    {group.items.map((item) => (
                      <li key={item} className={styles.bulletItem}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <p className={styles.trademarkNote}>{t("projectTrademarkNote")}</p>
          </section>
        )}

        {product.photos && (
          <section className={styles.photos}>
            <h2 className={styles.sectionTitle}>{product.photos.title}</h2>
            <p className={styles.photosIntro}>{product.photos.intro}</p>
            <div className={styles.photoGrid}>
              {product.photos.items.map((photo: { src: string; caption: string }) => (
                <figure key={photo.src}>
                  <Image src={photo.src} alt={photo.caption} width={1000} height={1333} sizes="(max-width: 768px) 100vw, 380px" />
                  <figcaption>{photo.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className={styles.related}>
            <h2 className={styles.relatedTitle}>{t("relatedProducts")}</h2>
            <ProductGrid products={relatedProducts} viewDetailsLabel={t("viewDetails")} />
            <AiImageNotice />
          </section>
        )}
      </div>
      <PageGuide locale={locale} guideKey={`product-${id}`} />
    </div>
  );
}
