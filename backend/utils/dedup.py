import difflib

def is_similar(title1: str, title2: str, threshold: float = 0.6) -> bool:
    """
    Compare two titles using difflib.SequenceMatcher.
    Returns True if the similarity ratio is above the threshold.
    """
    if not title1 or not title2:
        return False
    # Normalize strings: lowercase and remove non-alphanumeric characters except spaces
    t1 = "".join(c for c in title1.lower() if c.isalnum() or c.isspace()).strip()
    t2 = "".join(c for c in title2.lower() if c.isalnum() or c.isspace()).strip()
    
    # Calculate similarity ratio
    ratio = difflib.SequenceMatcher(None, t1, t2).ratio()
    return ratio >= threshold
