-- Rice Coffee: prices from Mam's sheet, now available to order
update products set
  status = 'available', label = 'New',
  packs = '[{"bags":20,"price":199},{"bags":35,"price":299},{"bags":70,"price":599}]'::jsonb,
  description = 'A comforting coffee alternative made from carefully roasted rice, delivering a rich, toasted aroma and a naturally smooth, earthy flavor. Enjoy the warmth and familiar comfort of a coffee-like drink without caffeine.',
  tagline = '100% roasted rice. No coffee beans. No added sugar.',
  features = array['100% roasted rice','Naturally caffeine-free','No coffee beans','No added sugar','A warm, comforting coffee alternative'],
  prepare = array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes','Steep longer for a stronger roasted flavor'],
  enjoy = 'Enjoy hot, iced, or add milk, honey, or your preferred sweetener.'
where id = 'pure-rice-coffee';

update products set
  status = 'available', label = 'New',
  packs = '[{"bags":20,"price":199},{"bags":35,"price":299},{"bags":70,"price":599}]'::jsonb,
  description = 'A unique blend of roasted rice and malunggay, combining the rich, comforting aroma of roasted rice with the earthy character of malunggay. A caffeine-free alternative for those who enjoy a warm, nourishing-style beverage as part of their everyday routine.',
  tagline = 'Roasted rice and malunggay. No added sugar.',
  features = array['Roasted rice blended with malunggay','Caffeine-free','No added sugar','A distinctive roasted and herbal flavor','Enjoy hot or iced'],
  prepare = array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes'],
  enjoy = 'Enjoy it plain, with honey, milk, or your preferred sweetener.'
where id = 'rice-coffee-malunggay';

select id, status, packs from products order by sort;
