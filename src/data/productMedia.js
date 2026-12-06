// Approved R25 captures are intentionally absent. Switch a slot to mode: 'approved'
// and add a versioned, local public URL only after the product team clears the asset.
//
// `frame` describes how an approved capture is presented inside its established
// composition: 'window' (application window chrome), 'device' (device bezel) or
// 'plain' (bare responsive crop). Concept mode ignores `frame` and renders the
// chapter's original conceptual illustration instead.
export const productMedia = {
  heroWorkspace: {
    mode: 'concept',
    frame: 'window',
    src: null,
    alt: 'Illustrative Sornio workspace with fictional sample figures; not released application software.',
  },
  workflowWorkspace: {
    mode: 'concept',
    frame: 'window',
    src: null,
    alt: 'Illustrative Sornio workflow screen with fictional sample figures; not released application software.',
  },
};
