"""Turn review text into a simpler form for later analysis.

Each function does one step so you can test and reuse them on their own.
Nothing here decides whether a review is positive or negative.

The original sentence stays in the ``review_text`` column. Cleaned text and
tokens are stored in new columns.
"""

from __future__ import annotations

import re

import pandas as pd
from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer
from nltk.tokenize import RegexpTokenizer

from app.processing.reviews import REVIEW_TEXT_COLUMN, ReviewDataError

# Words that flip the meaning of a sentence. NLTK's default stop-word list
# includes several of these ("no", "not", "nor"). We keep them so a later
# sentiment step can still see the difference between "good" and "not good".
NEGATION_WORDS = frozenset(
    {
        "no",
        "not",
        "nor",
        "never",
        "neither",
        "none",
        "nobody",
        "nothing",
        "nowhere",
        "without",
    }
)

# After punctuation is removed, a token is a run of letters or digits.
_TOKENIZER = RegexpTokenizer(r"[a-z0-9]+")

_resources_ready = False
_stop_words: set[str] | None = None
_lemmatizer: WordNetLemmatizer | None = None


def ensure_nltk_resources() -> None:
    """Download the small NLTK datasets this module needs, once per process.

    Stop-word removal needs the 'stopwords' corpus. Lemmatization needs
    'wordnet' and 'omw-1.4'. The download is skipped when the files are
    already on the machine.
    """
    global _resources_ready
    if _resources_ready:
        return

    import nltk

    needed = (
        ("corpora/stopwords", "stopwords"),
        ("corpora/wordnet", "wordnet"),
        ("corpora/omw-1.4", "omw-1.4"),
    )
    for resource_path, package_name in needed:
        try:
            nltk.data.find(resource_path)
        except LookupError:
            downloaded = nltk.download(package_name, quiet=True)
            if not downloaded:
                raise ReviewDataError(
                    f"NLTK could not download '{package_name}'. "
                    "Check your network connection, then run: "
                    f"python -m nltk.downloader {package_name}"
                )
    _resources_ready = True


def to_lowercase(text: str) -> str:
    """Convert a review to lowercase so 'Battery' and 'battery' match later."""
    return text.lower()


def remove_punctuation(text: str) -> str:
    """Replace punctuation and symbols with a space.

    A space (instead of deleting the character) keeps 'well-built' as two
    words, 'well built', rather than gluing them into 'wellbuilt'.
    """
    return re.sub(r"[^a-z0-9\s]", " ", text)


def remove_extra_spaces(text: str) -> str:
    """Collapse repeated whitespace and strip the ends of the string."""
    return re.sub(r"\s+", " ", text).strip()


def tokenize(text: str) -> list[str]:
    """Split cleaned text into word tokens.

    Uses NLTK's RegexpTokenizer. This does not need the Punkt sentence model
    because punctuation has already been removed.
    """
    return _TOKENIZER.tokenize(text)


def remove_stop_words(tokens: list[str]) -> list[str]:
    """Drop very common English words that rarely help a review summary.

    Negation words are kept. Tokens are expected to already be lowercase.
    """
    stops = _english_stop_words()
    return [token for token in tokens if token and token not in stops]


def lemmatize_tokens(tokens: list[str]) -> list[str]:
    """Reduce tokens to a dictionary base form where WordNet can do so.

    Examples: 'batteries' -> 'battery', 'running' -> 'run'.
    WordNet lemmatizes one part of speech at a time. We try the noun form
    first, then the verb form, and keep whichever one actually changes.
    This is a simple rule, not a full part-of-speech tagger.
    """
    lemmatizer = _wordnet_lemmatizer()
    lemmas: list[str] = []
    for token in tokens:
        noun_form = lemmatizer.lemmatize(token, pos="n")
        if noun_form != token:
            lemmas.append(noun_form)
            continue
        lemmas.append(lemmatizer.lemmatize(token, pos="v"))
    return lemmas


def clean_review_text(text: str) -> str:
    """Apply the surface cleanup steps and return one string.

    Order matters: lowercase first, because punctuation removal only keeps
    the characters a-z and 0-9.
    """
    cleaned = "" if text is None else str(text)
    cleaned = to_lowercase(cleaned)
    cleaned = remove_punctuation(cleaned)
    cleaned = remove_extra_spaces(cleaned)
    return cleaned


def preprocess_review_text(text: str) -> dict:
    """Run every text step on one review.

    ``cleaned_text`` still contains ordinary words such as 'the', so a person
    can read it. ``tokens`` are the lemmatized content words, with stop words
    removed. Those tokens are what later analysis should count.
    """
    cleaned_text = clean_review_text(text)
    tokens = tokenize(cleaned_text)
    content_tokens = remove_stop_words(tokens)
    lemmas = lemmatize_tokens(content_tokens)
    return {
        "cleaned_text": cleaned_text,
        "tokens": lemmas,
    }


def preprocess_reviews(reviews: pd.DataFrame) -> pd.DataFrame:
    """Add ``cleaned_text`` and ``tokens`` without changing ``review_text``."""
    if REVIEW_TEXT_COLUMN not in reviews.columns:
        raise ReviewDataError(
            "Cannot preprocess reviews because the 'review_text' column is missing."
        )

    processed = reviews.copy()
    results = processed[REVIEW_TEXT_COLUMN].map(preprocess_review_text)
    processed["cleaned_text"] = results.map(lambda item: item["cleaned_text"])
    processed["tokens"] = results.map(lambda item: item["tokens"])
    return processed


def _english_stop_words() -> set[str]:
    """Load the NLTK English stop-word list, minus negation words."""
    global _stop_words
    if _stop_words is None:
        ensure_nltk_resources()
        _stop_words = set(stopwords.words("english")) - set(NEGATION_WORDS)
    return _stop_words


def _wordnet_lemmatizer() -> WordNetLemmatizer:
    """Create the lemmatizer once and reuse it."""
    global _lemmatizer
    if _lemmatizer is None:
        ensure_nltk_resources()
        _lemmatizer = WordNetLemmatizer()
    return _lemmatizer
