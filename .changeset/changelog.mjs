import github from "@changesets/changelog-github"

const ownerThanks = " Thanks [@spaansba](https://github.com/spaansba)!"

export default {
  ...github,
  getReleaseLine: async (...args) =>
    (await github.getReleaseLine(...args)).replace(ownerThanks, ""),
}
