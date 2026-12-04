"use strict";

const publicKeyContainer = document.getElementById("publicKeyContainer");
const togglePublicKey = document.getElementById("togglePublicKey");
const buttonText = document.getElementById("buttonText");
const publicKeyShort = document.getElementById("publicKeyShort");
const publicKeyLong = document.getElementById("publicKeyLong");
const toggleTextChevron = document.getElementById("toggleTextChevron");

if (togglePublicKey) {
    togglePublicKey.addEventListener("click", showFullKey);
}

function showFullKey() {
    if (publicKeyContainer.className === "open") {
        publicKeyContainer.className = "";
        toggleTextChevron.className = "govuk-accordion-nav__chevron govuk-accordion-nav__chevron--down";
        buttonText.innerHTML = "Show the full public key";
        publicKeyShort.classList.remove("govuk-!-display-none");
        publicKeyLong.classList.add("govuk-!-display-none");
        togglePublicKey.setAttribute("aria-expanded", "false");
        publicKeyLong.removeAttribute("aria-labelledby");
        publicKeyShort.setAttribute("aria-labelledby", "public-key");
    } else {
        publicKeyContainer.className = "open";
        toggleTextChevron.className = "govuk-accordion-nav__chevron";
        buttonText.innerHTML = "Hide the full public key";
        publicKeyShort.classList.add("govuk-!-display-none");
        publicKeyLong.classList.remove("govuk-!-display-none");
        togglePublicKey.setAttribute("aria-expanded", "true");
        publicKeyShort.removeAttribute("aria-labelledby");
        publicKeyLong.setAttribute("aria-labelledby", "public-key");
    }
}
