-- Two published textbooks had been filed as slides. Held back (not deleted): set kind back to 'slides' to undo.
update public.library_items set kind = 'textbook'
 where kind = 'slides' and drive_id in ('1Ij3shDBeFTMjKBSje65Ypr3B4ZUpKHRz', '1EPLu8O9EPwiCYW3ljopSW_CjgqD1HNkS');
