-- Hold back AUR upgrades whose PKGBUILD changed in the last 3 days. Malicious
-- pushes to the AUR (hijacked or adopted-orphan packages) are usually caught and
-- reverted within days, so waiting means installing what others already ran.
-- skip_menu = false keeps yay's own exclusion menu after this pre-filter.
yay.create_autocmd("UpgradeSelect", {
  desc = "skip recently modified AUR upgrades",
  callback = function(event)
    local exclude = {}
    local recent_cutoff = os.time() - (3 * 24 * 60 * 60)
    for _, pkg in ipairs(event.data.upgrades) do
      if pkg.repository == "aur" and pkg.last_modified >= recent_cutoff then
        yay.log.warn("pre-excluding recently modified AUR package:", pkg.name)
        table.insert(exclude, pkg.name)
      end
    end

    return { exclude = exclude, skip_menu = false }
  end,
})
