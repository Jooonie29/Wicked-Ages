#!/usr/bin/env python3
# Moves Flow 2K downloads (only those newer than assets/.grab_mark) into flow_raw/ under their asset ids.
import os, glob, shutil
H = os.path.dirname(os.path.abspath(__file__)); mark = os.path.getmtime(H + '/.grab_mark')
MAP = {
 'Seated_pope_on_stone_throne': 'cut_formosus_enthroned', 'Manuscript_page_with_wax_seal': 'prop_charge_manuscript',
 'Framed_portrait_of_elderly_pope': 'prop_portrait_frame', 'Two_gravediggers_holding_tools': 'cut_gravediggers',
 'Monks_carrying_wooden_bier': 'cut_pallbearers', 'Monk_hauling_shrouded_bundle': 'cut_monk_bundle',
 'Townspeople_raising_fists': 'cut_torch_crowd', 'Frightened_deacon_clasping_hands': 'cut_deacon',
 'Clerics_standing_in_a_row': 'cut_clerics_row', 'Elderly_man_giving_Latin_blessing': 'cut_hand_blessing',
 'Interior_of_old_Saint_Peter': 'plate_peters_nave', 'Empty_medieval_stone_prison_cell': 'plate_prison_cell',
 'Open_grave_outside_Roman_walls': 'plate_common_grave', 'Medieval_Rome_night_skyline': 'plate_lateran_exterior_night',
 'Candlelit_stone_wall_with_nail': 'plate_wall_portrait', 'Lit_candle_on_writing_desk': 'plate_scriptorium_desk',
 'Empty_stone_crypt_in_moonlight': 'plate_crypt_tomb',
}
for f in sorted(glob.glob(os.path.expanduser('~/Downloads/*_2K*.jpg'))):
    if os.path.getmtime(f) <= mark: continue
    name = os.path.basename(f); hit = [v for k, v in MAP.items() if name.startswith(k)]
    if not hit: print('unmapped (left in place):', name); continue
    dst = f'{H}/flow_raw/{hit[0]}.jpg'
    if os.path.exists(dst): os.remove(f); print('duplicate removed:', name); continue
    shutil.move(f, dst); print(f'{hit[0]:30s} <- {name}')
missing = [v for v in MAP.values() if not os.path.exists(f'{H}/flow_raw/{v}.jpg')]
print('missing:', missing or 'none')
