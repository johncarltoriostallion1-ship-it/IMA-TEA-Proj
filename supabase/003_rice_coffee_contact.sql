-- Rice Coffee photos + copy, new contact details, InstaPay QR payment
update products set
  images = array['assets/p-pure-rice-front.webp','assets/rice-coffee-pair.webp','assets/rice-coffee-pair-2.webp'],
  sub = 'Caffeine-free coffee alternative',
  description = 'A comforting coffee alternative made from 100% roasted rice, with a rich, toasted aroma and a naturally smooth flavor. All the warmth of your morning cup, without the caffeine.',
  tagline = '100% roasted rice. Naturally caffeine-free. No added sugar.',
  features = array['100% roasted rice','Naturally caffeine-free','No added sugar','20 tea bags (2 g each) · Net wt. 40 g','A warm, comforting coffee alternative'],
  prepare = array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes','Steep longer for a stronger roasted flavor','Best enjoyed anytime, morning or afternoon'],
  enjoy = 'Enjoy hot or iced, or add milk or honey.',
  label = 'Coming Soon'
where id = 'pure-rice-coffee';

update products set
  images = array['assets/p-rice-malunggay-front.webp','assets/p-rice-malunggay-back.webp','assets/rice-malunggay-lifestyle.webp'],
  sub = 'Roasted rice + malunggay',
  description = 'A wholesome blend of roasted rice and malunggay, giving you a smooth, nutty taste and a refreshing herbal twist. A caffeine-free coffee alternative for your everyday routine.',
  tagline = 'Caffeine-free. No added sugar. Naturally herbal.',
  features = array['Roasted rice blended with malunggay','Caffeine-free','No added sugar','Naturally herbal','20 tea bags (2 g each) · Net wt. 40 g'],
  prepare = array['Steep 1 tea bag in 200–250 ml hot water for 3–5 minutes','Stir and enjoy','Best time: anytime, morning or afternoon'],
  enjoy = 'Enjoy hot or iced, or add milk or honey.',
  label = 'Coming Soon'
where id = 'rice-coffee-malunggay';

update settings set value = value || jsonb_build_object('email','imateaco@gmail.com','phone','0924 338 3477') where key = 'contact';
update settings set value = value || jsonb_build_object('cod',true,'bank',true,'gcash',false,'qr_image','') where key = 'payments';


select id, status, array_length(images,1) imgs from products order by sort;
