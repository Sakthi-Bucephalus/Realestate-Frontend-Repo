import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const setMetaTag = (selector, attrName, attrVal, content) => {
  if (!content) return;
  let tag = document.querySelector(selector);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrVal);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
};

/**
 * Dynamically updates document title, meta description, and Open Graph tags
 * for SEO and public route metadata consistency.
 */
export const DocumentTitle = ({ title, description }) => {
  const location = useLocation();

  useEffect(() => {
    const defaultTitle = 'LevoraLead | Complete Real Estate Business Management Platform';
    const fullTitle = title ? `${title} | LevoraLead` : defaultTitle;
    document.title = fullTitle;

    const finalDescription =
      description ||
      'Manage real estate leads, Meta Lead Ads, properties, site visits, GPS verification, bookings, payments, employees, and business analytics with LevoraLead.';

    setMetaTag('meta[name="description"]', 'name', 'description', finalDescription);
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', fullTitle);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', finalDescription);
  }, [title, description, location.pathname]);

  return null;
};
