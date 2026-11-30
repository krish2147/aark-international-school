// Circulars: past calendar dates drop off the highlights list; once all have
// passed, the list is replaced by a pointer to the full PDF.
(function(){var l=document.querySelector('.calendar-list');if(!l)return;var d=new Date(),t=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');l.querySelectorAll('li[data-date]').forEach(function(li){if(li.dataset.date<t)li.remove()});if(!l.querySelector('li')){l.previousElementSibling&&(l.previousElementSibling.textContent='The full school calendar is in the PDF below.');l.remove()}})();
